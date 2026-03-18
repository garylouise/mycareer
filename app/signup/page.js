import SignupForm from "./SignupForm";

export default async function SignupPage({ searchParams }) {
  const params = await searchParams;
  const requestedPath = params?.next || "/";
  const nextPath = requestedPath.startsWith("/") ? requestedPath : "/";

  return <SignupForm nextPath={nextPath} />;
}
