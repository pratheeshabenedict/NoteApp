import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        try {
            const savedUser = JSON.parse(localStorage.getItem('user') || 'null');
            const token = localStorage.getItem('access_token');

          
            if (savedUser && token) {
                setUser(savedUser);
            } else {
                
                localStorage.removeItem('user');
                localStorage.removeItem('access_token');
            }
        } catch (error) {
            console.error('Error loading saved user:', error);
           
            localStorage.removeItem('user');
            localStorage.removeItem('access_token');
        } finally {
            setLoading(false);
        }
    }, []);

    const login = async (email, password) => {
        try {
            const response = await fetch('http://localhost:5000/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({ email, password }),
            });

            if (response.ok) {
                const data = await response.json();

                
                const userData = {
                    id: data.user.id,
                    email: data.user.email,
                    name: data.user.name,
                    avatar: data.user.avatar,
                    provider: data.user.provider
                };

               
                setUser(userData);
                localStorage.setItem('user', JSON.stringify(userData));
                localStorage.setItem('access_token', data.token);

                return userData;
            } else {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Login failed');
            }
        } catch (error) {
            console.error('Login error:', error);
            throw error; 
        }
    };

    const register = async (email, password, name) => {
        try {
            const response = await fetch('http://localhost:5000/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({ email, password, name }),
            });

            if (response.ok) {
                const data = await response.json();

                const userData = {
                    id: data.user.id,
                    email: data.user.email,
                    name: data.user.name,
                    avatar: data.user.avatar,
                    provider: data.user.provider
                };

                setUser(userData);
                localStorage.setItem('user', JSON.stringify(userData));
                localStorage.setItem('access_token', data.token);

                return userData;
            } else {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Registration failed');
            }
        } catch (error) {
            console.error('Registration error:', error);
            throw error; 
        }
    };

    
    const setOAuthUser = (userData, token) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('access_token', token);
    };


    const loginWithOAuth = async (provider, userData) => {
        try {
            const response = await fetch('http://localhost:5000/auth/oauth', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({
                    provider,
                    userData: {
                        id: userData.id,
                        email: userData.email,
                        name: userData.name,
                        avatar: userData.avatar,
                    },
                }),
            });

            let user;
            if (response.ok) {
                const data = await response.json();
                user = {
                    id: data.user.id,
                    email: data.user.email,
                    name: data.user.name,
                    avatar: data.user.avatar,
                    provider: data.user.provider
                };

                
                if (data.token) {
                    localStorage.setItem('access_token', data.token);
                }
            } else {
                user = {
                    id: userData.id || Date.now().toString(),
                    email: userData.email,
                    name: userData.name,
                    avatar: userData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=6366f1&color=fff`,
                    provider,
                };
            }

            setUser(user);
            localStorage.setItem('user', JSON.stringify(user));
            return user;
        } catch (error) {
            console.warn('OAuth API failed, using fallback:', error);
            const user = {
                id: userData.id || Date.now().toString(),
                email: userData.email,
                name: userData.name,
                avatar: userData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=6366f1&color=fff`,
                provider,
            };

            setUser(user);
            localStorage.setItem('user', JSON.stringify(user));
            return user;
        }
    };

    const logout = async () => {
        try {
            const token = localStorage.getItem('access_token');

            if (token) {
                await fetch('http://localhost:5000/auth/logout', {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    credentials: 'include',
                });
            }
        } catch (error) {
            console.warn('Logout API failed:', error);
        } finally {
            
            setUser(null);
            localStorage.removeItem('user');
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
        }
    };

    
    const getToken = () => {
        return localStorage.getItem('access_token');
    };

  
    const isAuthenticated = () => {
        return !!(user && localStorage.getItem('access_token'));
    };

    const getAuthHeaders = () => {
        const token = getToken();
        return {
            'Authorization': `Bearer ${token}`,
        };
    };
    const value = {
        user,
        setUser: setOAuthUser,
        login,
        register,
        loginWithOAuth,
        logout,
        loading,
        getToken,
        isAuthenticated,
        getAuthHeaders
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};