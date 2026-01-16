import express from "express";
import jwt from "jsonwebtoken";
import { supabase } from "../config/supabase.js";
import { logger } from "../config/logger.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { email, password, fullName, organization, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: "Password must be at least 6 characters" });
    }

    // Create user in Supabase Auth
    const { data: authData, error: authError } =
      await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

    if (authError) {
      logger.error("Registration error:", authError);
      return res.status(400).json({ error: authError.message });
    }

    // Create user profile in public.users table
    const { error: profileError } = await supabase.from("users").insert({
      id: authData.user.id,
      email: email,
      full_name: fullName || email.split("@")[0],
      organization: organization || null,
      role: role || "consumer",
    });

    if (profileError) {
      logger.error("Profile creation error:", profileError);
      // Cleanup: delete auth user if profile creation fails
      await supabase.auth.admin.deleteUser(authData.user.id);
      return res.status(400).json({ error: "Failed to create user profile" });
    }

    logger.info(`User registered: ${email}`);
    res.status(201).json({
      message: "User registered successfully",
      userId: authData.user.id,
    });
  } catch (err) {
    logger.error("Register route error:", err);
    res.status(500).json({ error: "Registration failed" });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    // Sign in with Supabase Auth
    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (authError) {
      logger.warn(`Login failed for ${email}: ${authError.message}`);
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("*")
      .eq("id", authData.user.id)
      .single();

    if (profileError) {
      logger.error("Profile fetch error:", profileError);
    }

    logger.info(`User logged in: ${email}`);
    res.json({
      token: authData.session.access_token,
      user: {
        id: authData.user.id,
        email: authData.user.email,
        fullName: profile?.full_name,
        role: profile?.role,
        organization: profile?.organization,
      },
    });
  } catch (err) {
    logger.error("Login route error:", err);
    res.status(500).json({ error: "Login failed" });
  }
});

// VERIFY TOKEN
router.get("/verify", (req, res) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Token required" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    res.json({ valid: true, user: decoded });
  } catch (err) {
    res.status(403).json({ valid: false, error: "Invalid token" });
  }
});

export default router;
