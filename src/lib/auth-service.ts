import { supabase } from "./supabase";

function mapAuthError(error: Error): string {
  const message = error.message.toLowerCase();
  if (message.includes("invalid login credentials")) {
    return "Incorrect email or password. Please try again.";
  }
  if (message.includes("already registered") || message.includes("already exists")) {
    return "An account with this email already exists. Try signing in instead.";
  }
  if (message.includes("rate limit")) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (message.includes("failed to fetch") || message.includes("network")) {
    return "Could not reach the server. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
}

export async function signUp(email: string, password: string): Promise<void> {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw new Error(mapAuthError(error));
  if (!data.session) {
    throw new Error(
      "Account created. If email confirmation is required, check your inbox before signing in.",
    );
  }
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(mapAuthError(error));
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(mapAuthError(error));
}
