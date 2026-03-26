require("dotenv").config();
const express = require("express");
const { Resend } = require("resend");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const resend = new Resend(process.env.RESEND_API_KEY);

const PRODUCTS = {
  "Emergency Trauma Kit":      12500,
  "Essential Medicines Pack":  3800,
  "Cold-Chain Vaccines":       95000,
  "Packed Red Cells & Plasma": 24500,
  "Insulin & Glucose Pack":    6800,
  "Rabies Post-Exposure Kit":  18500,
};

app.post("/checkout", async (req, res) => {
  const { name, email, cart } = req.body;

  if (!cart || !Array.isArray(cart) || cart.length === 0) {
    return res.status(400).json({ error: "Cart is empty." });
  }

  const FLIGHT_FEE = 500;
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const total = subtotal + FLIGHT_FEE;

  const orderId = `MD-${Date.now()}`;
  const date    = new Date().toLocaleDateString("en-IN", {
    day: "numeric", month: "long", year: "numeric"
  });

  try {
    await resend.emails.send({
      from: "Med Air <onboarding@resend.dev>",
      to: "adityarajesh1122@gmail.com",
      subject: `✅ Order Confirmed – Med Air (#${orderId})`,
      html: `<div style="font-family:sans-serif;max-width:520px;margin:auto;">
        <h2>Payment Confirmed!</h2>
        <p>Hi ${name}, thank you for your order.</p>
        <p><strong>Order ID:</strong> ${orderId}</p>
        <p><strong>Date:</strong> ${date}</p>
        <table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0; border-collapse: collapse;">
          ${cart.map(item => `
            <tr>
              <td style="padding:12px 14px;border-top:1px solid #f1f5f9;">
                ${item.quantity}x ${item.name}
              </td>
              <td style="padding:12px 14px;border-top:1px solid #f1f5f9;text-align:right;">
                ₹${(item.price * item.quantity).toLocaleString("en-IN")}
              </td>
            </tr>
          `).join('')}
        </table>
        <hr/>
        <p>Subtotal: ₹${subtotal.toLocaleString("en-IN")}</p>
        <p>Flight Fee: ₹500</p>
        <p><strong>Total Paid: ₹${total.toLocaleString("en-IN")}</strong></p>
        <hr/>
        <p style="color:#6b7280;font-size:.85rem;">© 2025 Med Air</p>
      </div>`,
    });

    console.log("✅ Email sent | Order", orderId, "| Items", cart.length);
    res.json({ success: true, orderId, total });

  } catch (err) {
    console.error("❌ Resend error:", err.message);
    res.status(500).json({ error: "Email failed." });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running → http://localhost:${PORT}`));
