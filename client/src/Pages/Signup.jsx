
function Signup() {

    return (
    <div className="Signup">
      <h1>SoundWave</h1>
      <h2>Create your account and jam out </h2>

      <form id="signupForm" onSubmit={handleSubmit} noValidate>
        <label htmlFor="username">Username</label>
        <input type="text" id="username" name="username" autoComplete="username" placeholder="Username" value={form.username} onChange={handleChange} required />

        <label htmlFor="email">Email</label>
        <input type="email" id="email" name="email" autoComplete="email" placeholder="Email" value={form.email} onChange={handleChange} required />

        <label htmlFor="displayName">Display name (optional)</label>
        <input type="text" id="displayName" name="displayName" autoComplete="nickname" placeholder="Display name" value={form.displayName} onChange={handleChange}/>

        <label htmlFor="password">Password</label>
        <input type="password" id="password" name="password" autoComplete="new-password" placeholder="At least 8 characters" value={form.password} onChange={handleChange} required />

        <label htmlFor="confirmPassword">Confirm password</label>
        <input type="password" id="confirmPassword" name="confirmPassword" autoComplete="new-password" placeholder="Repeat your password" value={form.confirmPassword} onChange={handleChange}required/>

        {error && <p role="alert">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Sign up'}
        </button>
      </form>

      <p>Already have an account? <Link to="/login">Log in</Link></p>
    </div>
  );
}

export default Signup;