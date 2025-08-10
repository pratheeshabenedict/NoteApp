import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import OAuthButton from "../components/OAuthButton";
import PasswordInput from "../components/PasswordInput";

export default function Login() {
  const { login, setUser } = useAuth(); 
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  
  useEffect(() => {
    const token = searchParams.get("token");
    const errorParam = searchParams.get("error");

    if (token && token.trim() !== "") {
      try {
       
        const tokenParts = token.split(".");
        if (tokenParts.length !== 3) {
          throw new Error("Invalid JWT format");
        }

        const payload = JSON.parse(atob(tokenParts[1]));
        console.log('Decoded OAuth payload:', payload);

        
        if (!payload.userId || !payload.email) {
          throw new Error("Invalid token payload - missing required fields");
        }

        
        setUser({
          id: payload.userId,
          email: payload.email,
          name: payload.name || payload.email.split("@")[0],
          provider: payload.provider || 'oauth',
        }, token); 

      
        navigate("/dashboard", { replace: true });
      } catch (error) {
        console.error("Error processing OAuth token:", error);
        setError("OAuth authentication failed. Please try again.");
        navigate("/auth/login", { replace: true });
      }
    } else if (errorParam) {
      setError("Authentication failed. Please try again.");
    }
  }, [searchParams, navigate, setUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (error) {
      setError("User not found or incorrect credentials.");
      setTimeout(() => {
        navigate("/auth/register");
      }, 2000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white shadow-lg rounded-lg p-8 max-w-md w-full space-y-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl font-bold">L</span>
          </div>
          <h2 className="text-2xl font-semibold text-gray-800">Welcome Back</h2>
          <p className="text-sm text-gray-500">Login to your account</p>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm text-center">
            {error}
            {error.includes("not found") && (
              <div className="mt-2 text-xs">Redirecting to register...</div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
            disabled={loading}
          />
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="flex items-center justify-center text-gray-400">
          <span className="w-1/5 border-b border-gray-300"></span>
          <span className="mx-2 text-sm">OR</span>
          <span className="w-1/5 border-b border-gray-300"></span>
        </div>

        <div className="space-y-3">
          <OAuthButton provider="google" />
          <OAuthButton provider="github" />
        </div>

        <div className="text-center text-sm">
          <span className="text-gray-600">Don't have an account? </span>
          <Link to="/auth/register" className="text-blue-600 hover:text-blue-800 font-medium">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
}