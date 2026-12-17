import { Object, Swap, User } from '@models';
import { ConflictError, NotFoundError, AuthorizationError } from '@errors';
import { Op } from 'sequelize';
import type { Transaction } from 'sequelize';
import { getSequelize } from '@config/database';
import { notificationService } from '@services/notificationService';
import { applyCursorPagination, buildCursorWhereClause, encodeCursor } from '@utils/pagination';

const sequelize = getSequelize();
const ACTIVE_STATUSES: Array<'pending' | 'accepted'> = ['pending', 'accepted'];
export const SWAP_RESERVATION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

async function assertObjectsAvailable(
  offeredObjectId: number,
  wantedObjectId: number | null,
  transaction: Transaction,
  transactionId?: number
): Promise<void> {
  const objectIds = [offeredObjectId, wantedObjectId].filter((id): id is number => id !== null);
  const activeWhere = {
    status: { [Op.in]: ACTIVE_STATUSES },
    id: transactionId ? { [Op.ne]: transactionId } : { [Op.ne]: 0 },
    [Op.or]: [
      { offeredObjectId: { [Op.in]: objectIds } },
      { wantedObjectId: { [Op.in]: objectIds } },
    ],
  };

  const conflict = await Swap.findOne({
    where: activeWhere,
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
  if (conflict) {
    throw new ConflictError('Un dos obxetos xa está comprometido noutro trueque');
  }
}

export const swapService = {
  async create(
    userId: number,
    data: {
      offeredObjectId: number;
      wantedObjectId?: number;
      wantedDescription?: string;
      wantedTags?: string[];
    }
  ) {
    return sequelize.transaction(async transaction => {
      const offered = await Object.findByPk(data.offeredObjectId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!offered) throw new NotFoundError('Obxeto ofrecido non atopado');
      if (offered.userId !== userId)
        throw new AuthorizationError('Só podes ofrecer os teus obxetos');
      if (offered.type !== 'swap')
        throw new ConflictError('O obxeto non está dispoñible para trueque');
      if (offered.availability !== 'available')
        throw new ConflictError('O obxeto ofrecido xa non está dispoñible');

      let receiverId: number | null = null;
      if (data.wantedObjectId) {
        const wanted = await Object.findByPk(data.wantedObjectId, {
          transaction,
          lock: transaction.LOCK.UPDATE,
        });
        if (!wanted) throw new NotFoundError('Obxeto solicitado non atopado');
        if (wanted.userId === userId)
          throw new ConflictError('Non podes solicitar o teu propio obxeto');
        if (wanted.type !== 'swap')
          throw new ConflictError('O obxeto solicitado non está dispoñible para trueque');
        if (wanted.availability !== 'available')
          throw new ConflictError('O obxeto solicitado xa non está dispoñible');
        receiverId = wanted.userId;
      }

      await assertObjectsAvailable(data.offeredObjectId, data.wantedObjectId ?? null, transaction);

      const swap = await Swap.create(
        {
          proposerId: userId,
          receiverId,
          offeredObjectId: data.offeredObjectId,
          wantedObjectId: data.wantedObjectId ?? null,
          wantedDescription: data.wantedDescription ?? null,
          wantedTags: data.wantedTags ?? null,
          proposedAt: new Date(),
        },
        { transaction }
      );
      if (receiverId) {
        await notificationService.create(
          receiverId,
          'swap_created',
          'Nova proposta de trueque',
          `Recibiches unha nova proposta de trueque (#${swap.id}).`,
          swap.id,
          transaction
        );
      }
      return swap;
    });
  },

  async listMine(userId: number, cursor?: string, limit = 20) {
    const cursorFields = ['proposed_at', 'id'] as const;
    const order: Array<[string, 'DESC']> = [
      ['proposed_at', 'DESC'],
      ['id', 'DESC'],
    ];
    const pagination = applyCursorPagination({ cursor, limit, cursorFields, order });
    const cursorWhere = buildCursorWhereClause(cursor, cursorFields, order);
    const swaps = await Swap.findAll({
      where: {
        [Op.and]: [
          { [Op.or]: [{ proposerId: userId }, { receiverId: userId }] },
          ...(cursorWhere ? [cursorWhere] : []),
        ],
      },
      include: [
        { model: User, as: 'proposer', attributes: ['id', 'userName'] },
        { model: User, as: 'receiver', attributes: ['id', 'userName'] },
        { model: Object, as: 'offeredObject' },
        { model: Object, as: 'wantedObject' },
      ],
      order,
      limit: pagination.limit,
    });

    const data = swaps.slice(0, limit);
    const hasMore = swaps.length > limit;
    const lastSwap = data[data.length - 1];
    return {
      data,
      hasMore,
      nextCursor:
        hasMore && lastSwap
          ? encodeCursor({ proposed_at: lastSwap.proposedAt, id: lastSwap.id }, cursorFields)
          : null,
    };
  },

  async metrics() {
    const [total, pending, accepted, completed, cancelled, rejected] = await Promise.all([
      Swap.count(),
      Swap.count({ where: { status: 'pending' } }),
      Swap.count({ where: { status: 'accepted' } }),
      Swap.count({ where: { status: 'completed' } }),
      Swap.count({ where: { status: 'cancelled' } }),
      Swap.count({ where: { status: 'rejected' } }),
    ]);
    return {
      total,
      pending,
      accepted,
      completed,
      cancelled,
      rejected,
      completionRate: accepted + completed > 0 ? completed / (accepted + completed) : 0,
    };
  },

  async transition(
    id: number,
    userId: number,
    action: 'accept' | 'reject' | 'cancel' | 'complete'
  ) {
    return sequelize.transaction(async transaction => {
      const swap = await Swap.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
      if (!swap) throw new NotFoundError('Trueque non atopado');

      const isParticipant = swap.proposerId === userId || swap.receiverId === userId;
      if (!isParticipant) {
        throw new AuthorizationError('Non participas neste trueque');
      }

      const objectIds = [swap.offeredObjectId, swap.wantedObjectId].filter(
        (objectId): objectId is number => objectId !== null
      );
      const objects = await Object.findAll({
        where: { id: { [Op.in]: objectIds } },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (action === 'cancel') {
        if (swap.proposerId !== userId && swap.receiverId !== userId)
          throw new AuthorizationError('Non podes cancelar este trueque');
        if (!['pending', 'accepted'].includes(swap.status))
          throw new ConflictError('O trueque xa non se pode cancelar');
        swap.status = 'cancelled';
        const otherUserId = swap.proposerId === userId ? swap.receiverId : swap.proposerId;
        if (otherUserId) {
          await notificationService.create(
            otherUserId,
            'swap_cancelled',
            'Trueque cancelado',
            `O trueque #${swap.id} foi cancelado.`,
            swap.id,
            transaction
          );
        }
        for (const object of objects) {
          if (object.availability === 'reserved') {
            object.availability = 'available';
            await object.save({ transaction });
          }
        }
      } else {
        if (action === 'complete') {
          if (swap.status !== 'accepted')
            throw new ConflictError('Só podes completar un trueque aceptado');
          if (!swap.receiverId || (swap.receiverId !== userId && swap.proposerId !== userId))
            throw new AuthorizationError('Non participas neste trueque');
          for (const object of objects) {
            if (object.availability !== 'reserved') {
              throw new ConflictError('Os obxetos do trueque non están reservados');
            }
          }
          const confirmedAt = new Date();
          if (swap.proposerId === userId) {
            if (swap.proposerConfirmedAt) {
              throw new ConflictError('Xa confirmaches este trueque');
            }
            swap.proposerConfirmedAt = confirmedAt;
          } else {
            if (swap.receiverConfirmedAt) {
              throw new ConflictError('Xa confirmaches este trueque');
            }
            swap.receiverConfirmedAt = confirmedAt;
          }
          if (swap.proposerConfirmedAt && swap.receiverConfirmedAt) {
            for (const object of objects) {
              object.availability = 'transferred';
              object.transferredAt = confirmedAt;
              await object.save({ transaction });
            }
            swap.status = 'completed';
            swap.completedAt = confirmedAt;
            await notificationService.create(
              swap.proposerId,
              'swap_completed',
              'Trueque completado',
              `O trueque #${swap.id} foi confirmado por ambas partes.`,
              swap.id,
              transaction
            );
            if (swap.receiverId) {
              await notificationService.create(
                swap.receiverId,
                'swap_completed',
                'Trueque completado',
                `O trueque #${swap.id} foi confirmado por ambas partes.`,
                swap.id,
                transaction
              );
            }
          } else {
            const otherUserId = swap.proposerId === userId ? swap.receiverId : swap.proposerId;
            if (otherUserId) {
              await notificationService.create(
                otherUserId,
                'swap_confirmation_pending',
                'Falta unha confirmación',
                `A outra parte confirmou o trueque #${swap.id}; falta a túa confirmación.`,
                swap.id,
                transaction
              );
            }
          }
        } else {
          if (swap.receiverId !== userId)
            throw new AuthorizationError('Non podes modificar este trueque');
          if (swap.status !== 'pending') throw new ConflictError('O trueque xa non está pendente');
          if (action === 'accept' && !swap.wantedObjectId) {
            throw new ConflictError('Este trueque non ten un obxeto receptor definido');
          }
          if (action === 'accept') {
            await assertObjectsAvailable(
              swap.offeredObjectId,
              swap.wantedObjectId,
              transaction,
              swap.id
            );
            for (const object of objects) {
              if (object.availability !== 'available') {
                throw new ConflictError('Un dos obxetos xa non está dispoñible');
              }
              object.availability = 'reserved';
              await object.save({ transaction });
            }
          }
          swap.status = action === 'accept' ? 'accepted' : 'rejected';
          if (action === 'accept') {
            swap.acceptedAt = new Date();
            await notificationService.create(
              swap.proposerId,
              'swap_accepted',
              'Proposta aceptada',
              `A túa proposta de trueque #${swap.id} foi aceptada.`,
              swap.id,
              transaction
            );
          } else {
            await notificationService.create(
              swap.proposerId,
              'swap_rejected',
              'Proposta rexeitada',
              `A túa proposta de trueque #${swap.id} foi rexeitada.`,
              swap.id,
              transaction
            );
          }
        }
      }
      await swap.save({ transaction });
      return swap;
    });
  },

  async expireAcceptedReservations(now = new Date()): Promise<number> {
    const cutoff = new Date(now.getTime() - SWAP_RESERVATION_TTL_MS);
    const expired = await Swap.findAll({
      where: {
        status: 'accepted',
        acceptedAt: { [Op.lt]: cutoff },
      },
      attributes: ['id'],
    });

    let released = 0;
    for (const candidate of expired) {
      await sequelize.transaction(async transaction => {
        const swap = await Swap.findByPk(candidate.id, {
          transaction,
          lock: transaction.LOCK.UPDATE,
        });
        if (!swap || swap.status !== 'accepted' || !swap.acceptedAt || swap.acceptedAt >= cutoff) {
          return;
        }
        const objectIds = [swap.offeredObjectId, swap.wantedObjectId].filter(
          (objectId): objectId is number => objectId !== null
        );
        const objects = await Object.findAll({
          where: { id: { [Op.in]: objectIds } },
          transaction,
          lock: transaction.LOCK.UPDATE,
        });
        for (const object of objects) {
          if (object.availability === 'reserved') {
            object.availability = 'available';
            await object.save({ transaction });
          }
        }
        swap.status = 'cancelled';
        await notificationService.create(
          swap.proposerId,
          'swap_expired',
          'Reserva caducada',
          `O trueque #${swap.id} caducou e os obxetos volveron estar dispoñibles.`,
          swap.id,
          transaction
        );
        if (swap.receiverId) {
          await notificationService.create(
            swap.receiverId,
            'swap_expired',
            'Reserva caducada',
            `O trueque #${swap.id} caducou e os obxetos volveron estar dispoñibles.`,
            swap.id,
            transaction
          );
        }
        await swap.save({ transaction });
        released += 1;
      });
    }
    return released;
  },
};
