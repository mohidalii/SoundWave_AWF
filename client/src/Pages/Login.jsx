// import './Login.css'

function Login() {
  return (
    <div className="Login">

        <h1>SoundWave</h1>
        <h2>Log in to continue</h2>

        <form id="loginForm" action="/api/auth/login" method="POST" noValidate>
        <label htmlFor="identifier">Email or username</label>
        <input type="text" id="identifier" name="identifier" autoComplete="username" placeholder="Email or username" required />

        <label htmlFor="password">Password</label>
        <input type="password" id="password" name="password" autoComplete="current-password" placeholder="Password" required />

        <p id="errorMessage" role="alert" hidden></p>

        <button type="submit">Log in</button>
        </form>

        <p>Don't have an account? <a href="/signup">Sign up</a></p>    
    </div>
  )
};

// This lets other files import Login
export default Login;