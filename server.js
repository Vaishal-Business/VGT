import express from "express";
const app = express();

app.use(express.static("public")); // serve your UI

app.listen(3000, () => console.log("🚀 VGT UI running on http://localhost:3000"));
