const express = require("express");
const dotenv = require("dotenv");
const axios = require("axios");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

/* ---------- Utility Functions ---------- */

const isPrime = (num) => {
  if (num < 2) return false;
  for (let i = 2; i * i <= num; i++) {
    if (num % i === 0) return false;
  }
  return true;
};

const gcd = (a, b) => {
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return Math.abs(a);
};

const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);

/* ---------- Health Check API ---------- */

app.get("/health", (req, res) => {
  return res.status(200).json({
    is_success: true,
    official_email: process.env.OFFICIAL_EMAIL
  });
});

/* ---------- BFHL API ---------- */

app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        message: "Exactly one key is required"
      });
    }

    const key = keys[0];
    const value = body[key];
    let result;

    /* ---------- Fibonacci ---------- */
    if (key === "fibonacci") {
      if (!Number.isInteger(value) || value < 0) {
        throw new Error("Invalid fibonacci input");
      }

      const fib = [];
      for (let i = 0; i < value; i++) {
        if (i === 0) fib.push(0);
        else if (i === 1) fib.push(1);
        else fib.push(fib[i - 1] + fib[i - 2]);
      }
      result = fib;
    }

    /* ---------- Prime ---------- */
    else if (key === "prime") {
      if (!Array.isArray(value)) {
        throw new Error("Invalid prime input");
      }

      result = value.filter(
        (n) => Number.isInteger(n) && isPrime(n)
      );
    }

    /* ---------- LCM ---------- */
    else if (key === "lcm") {
      if (!Array.isArray(value) || value.length === 0) {
        throw new Error("Invalid lcm input");
      }

      result = value.reduce((acc, n) => {
        if (!Number.isInteger(n)) {
          throw new Error("Invalid lcm input");
        }
        return lcm(acc, n);
      });
    }

    /* ---------- HCF ---------- */
    else if (key === "hcf") {
      if (!Array.isArray(value) || value.length === 0) {
        throw new Error("Invalid hcf input");
      }

      result = value.reduce((acc, n) => {
        if (!Number.isInteger(n)) {
          throw new Error("Invalid hcf input");
        }
        return gcd(acc, n);
      });
    }

    /* ---------- AI ---------- */
    else if (key === "AI") {
      if (typeof value !== "string" || value.trim() === "") {
        throw new Error("Invalid AI input");
      }

      try {
        const response = await axios.post(
          "https://api.openai.com/v1/chat/completions",
          {
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: value }],
            max_tokens: 10
          },
          {
            headers: {
              Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
              "Content-Type": "application/json"
            }
          }
        );

        const text = response.data.choices[0].message.content;
        result = text.trim().split(/\s+/)[0]; // single-word response
      } catch {
        // External AI API may fail due torate limits
        result = "Unknown";
      }
    }

    /* ----------  for Invalid Key ---------- */
    else {
      return res.status(400).json({
        is_success: false,
        message: "Invalid key"
      });
    }

    return res.status(200).json({
      is_success: true,
      official_email: process.env.OFFICIAL_EMAIL,
      data: result
    });

  } catch (err) {
    return res.status(400).json({
      is_success: false,
      message: err.message
    });
  }
});

/* ---------- Server ---------- */

app.listen(PORT, () => {
  console.log(`Server running on PORT:${PORT}`);
});
