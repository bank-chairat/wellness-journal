import React, { useState } from 'react';
import { supabase } from '../../supabaseClient';
import { useAuth } from '../../Contexts/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // const [name, setName] = useState('');
  const [role, setRole] = useState('user'); // Default role
  const [errorMsg, setErrorMsg] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  const { user } = useAuth();
  

  const handleLogin = async (e) => {
    e.preventDefault();

    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            // name,
            role, // <-- This saves role to user_metadata
          },
        },
      });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      setErrorMsg('');
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMsg(error.message);
      } else {
        setErrorMsg('');

      }
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (user) {
    console.log(user)
    return (
      <div style={{ display: 'flex', justifyContent: 'center', textAlign: 'left', marginTop: 30, marginLeft: 110, marginRight: 10 }}>
        <div style={{ padding: 20, border: '1px solid #ccc', borderRadius: 10, width: 400 }}>
          <p>Welcome, </p>
    
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>User ID:</strong> {user.id}</p>
          <p><strong>Created At:</strong> {user.created_at}</p>
          <p><strong>Role:</strong> {user.user_metadata?.role || 'Unknown'}</p>
          <button onClick={handleLogout} style={{ marginTop: 20 }}>
            Log Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
    <div style={{ display: 'flex', justifyContent: 'center', textAlign: 'center', marginLeft: 100, marginTop: 30 }}>
      <form onSubmit={handleLogin}>
        <h2>{isSignUp ? 'Sign Up' : 'Login'}</h2>

        {isSignUp && (
          <>
            {/* <div style={{ marginBottom: 10 }}>
              <input
                style={{ height: 40, width: 300 }}
                type="text"
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div> */}

            <div style={{ marginBottom: 10 }}>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                style={{ height: 40, width: 300 }}
                required
              >
                <option value="user">User</option>
                <option value="doctor">Doctor</option>
              </select>
            </div>
          </>
        )}

        <div style={{ marginBottom: 10 }}>
          <input
            style={{ height: 40, width: 300 }}
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div style={{ marginBottom: 10 }}>
          <input
            style={{ height: 40, width: 300 }}
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit">{isSignUp ? 'Sign Up' : 'Login'}</button>

        <p style={{ marginTop: 10 }}>
          {isSignUp ? 'Already have an account?' : 'Don’t have an account?'}{' '}
          <span
            onClick={() => {
              setIsSignUp(!isSignUp);
              setErrorMsg('');
            }}
            style={{ cursor: 'pointer', color: 'blue' }}
          >
            {isSignUp ? 'Log in' : 'Sign up'}
          </span>
        </p>

        {errorMsg && <p style={{ color: 'red' }}>{errorMsg}</p>}
      </form>
     
    </div>
     <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginLeft: 100, marginTop: 30, flexDirection: 'column'}}>
       <div style={{ width: 340, justifySelf: 'center'}}><p>To see how it works, please use one of the following emails & password to log in
        --
        </p></div> 
       <p> * User 1 | emotion.ai.tester0001@gmail.com</p>
       <p> * User 2 | emotion.ai.tester0002@gmail.com</p>
       <p> * Doctor | emotion.ai.tester1000@gmail.com</p>
       <p>all with password -- ilovetotest</p>
     </div>
     </>
  );
};

export default Login;
