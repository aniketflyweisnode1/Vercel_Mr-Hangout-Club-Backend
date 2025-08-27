const express = require("express");
const http = require("http");
const connectDB = require('./src/config/database.js');
const cors = require('cors');
const routes = require('./src/routes/index.js');
const app = express();
const port = 3005
const server = http.createServer(app);
app.use(cors());
app.use(express.json());
connectDB();
routes(app);
app.get("/", (req, res) => {
        res.send("Hello World! Hangout Club");
});
server.listen(port, async () => {
    console.log(`app is running on port`, port)
});