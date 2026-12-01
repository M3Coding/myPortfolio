import express from 'express';
import bodyParser from 'body-parser';
import "dotenv/config";
import FormData from "form-data";
import Mailgun from "mailgun.js";

const app = express();
const port = 3000;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({extended: true}));
app.use(express.static('public'));
app.set('view engine', 'ejs');

const mailgun = new Mailgun(FormData);
const mg =mailgun.client({
    username: 'api',
    key:process.env.MAILGUN_API_KEY
});


app.get("/", (req, res) => {
    res.render("index.ejs");
})
app.get("/home", (req, res) => {
    res.render("home.ejs");
})

app.get("/thank-you", (req, res) => {
    res.send("Your request has been sent successfully!")
})
app.get("/resume", (req, res) => {
    res.render("resume.ejs");
})
app.get("/privacy", (req, res) => {
    res.render("privacy.ejs");
})

app.post("/api/send-email", async (req, res) => {
    const { name = "", email = "", phone = "", message = "", sms_opt_in } = req.body;
    const smsOptIn = sms_opt_in === "yes" ? "Yes" : "No";
    const escapeHtml = (value) =>
        String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

    const emailData = {
        from: `codinglifecorp@gmail.com`,
        to: "codinglifecorp@gmail.com",
        subject: `New Form Submission from ${String(name).replace(/[\r\n]+/g, " ")}`,
        text: `Received a new submission: \n\nName: ${name}\nEmail: ${email}\nPhone: ${phone}\nSMS opt-in: ${smsOptIn}\nInquiry: ${message}`,
        html: `<p><strong>Name:</strong> ${escapeHtml(name)}</p>
                <p><strong>Email:</strong> ${escapeHtml(email)}</p>
                <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
                <p><strong>SMS opt-in:</strong> ${smsOptIn}</p>
                <p><strong>Inquiry:</strong> ${escapeHtml(message)}</p>`

    };
    try {
        await mg.messages.create(process.env.MAILGUN_DOMAIN, emailData);
        return res.send("✅ Your request has been sent successfully!");
    } catch (error) {
        console.log(error);
        return res.status(500).json({success: false, error: 'Internal server error'})
    }

})
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
})

