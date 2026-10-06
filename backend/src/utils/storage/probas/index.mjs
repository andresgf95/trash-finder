import { app } from "../../../api/server/RunExpress.mjs";
import fileUpload from "express-fileupload";

app.use(fileUpload({
    useTempFiles: true,
    tempFileDir: "./uploads/",
}));

app.get('/', (req, res) => {
    res.json({ message: 'Hello World!' });
});

app.post('/files', (req, res) => {
    console.log(req.files);
    res.json({ message: 'Upload successful!' });
});