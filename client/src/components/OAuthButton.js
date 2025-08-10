import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";

export default function OAuthButton({ provider }) {
  const handleLogin = () => {
    window.location.href = `http://localhost:5000/auth/${provider}`;
  };

  return (
    <button
      onClick={handleLogin}
      className="w-full flex items-center justify-center gap-2 border py-2 rounded hover:bg-gray-100"
    >
      {provider === "google" && <FcGoogle size={20} />}
      {provider === "github" && <FaGithub size={20} />}
      <span className="capitalize">Continue with {provider}</span>
    </button>
  );
}
