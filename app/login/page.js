import LoginForm from "./LoginForm";

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  const requestedPath = params?.next || "/";
  const nextPath = requestedPath.startsWith("/") ? requestedPath : "/";

  return <LoginForm nextPath={nextPath} />;
}
