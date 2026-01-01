import React, { createContext, useContext, useEffect, useState } from 'react';
import API from '../services/api';


const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);


export const AuthProvider = ({ children }) => {
const [user, setUser] = useState(null);
const [loading, setLoading] = useState(true);


useEffect(() => {
const token = localStorage.getItem('token');
if (!token) { setLoading(false); return; }


API.get('/auth/me')
.then(res => setUser(res.data))
.catch(err => { localStorage.removeItem('token'); })
.finally(() => setLoading(false));
}, []);


const login = async (email, password) => {
const res = await API.post('/auth/login', { email, password });
const { token, user: u } = res.data;
localStorage.setItem('token', token);
setUser(u);
return u;
};


const register = async (name, email, password) => {
const res = await API.post('/auth/register', { name, email, password });
const { token, user: u } = res.data;
localStorage.setItem('token', token);
setUser(u);
return u;
};


const logout = () => {
localStorage.removeItem('token');
setUser(null);
};


const updateUser = (userData) => {
  setUser(userData);
};

return (
<AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
  {children}
</AuthContext.Provider>
);
};