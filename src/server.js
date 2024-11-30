const path = require("path");
const express = require("express");
const { ingestInquiry } = require("./ingest");
const client = require("./client");
const inbox = require("./inbox");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

app.post("/inquiry", async (req, res) => {
  try {
    const result = await ingestInquiry(req.body);
    res.status(201).json(result);
