import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Sun, Moon, LogIn, LogOut, User, ChevronDown } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { toggleUnit, toggleTheme } from '../../features/settings/settingsSlice';
import { clearSearch } from '../../features/weather/weatherSlice';
import type { RootState } from '../../app/store';
import SearchBar from '../common/SearchBar';
import { signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import { auth, googleProvider } from '../../firebase/config';

const Layout: React.FC = () => {
    const dispatch = useAppDispatch();
    const { unit, theme } = useAppSelector((state: RootState) => state.settings);
    const { user } = useAppSelector((state: RootState) => state.auth);
    const [isProfileOpen, setIsProfileOpen] = React.useState(false);
    const profileRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    React.useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [theme]);

    const handleLogin = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
        } catch (error: any) {
            console.error("Login failed", error);
            alert(`Login failed: ${error.message}\n\nPlease ensure you have enabled Google Auth in your Firebase Console and added localhost to authorized domains.`);
        }
    };

    const handleLogout = async () => {
        try {
            await firebaseSignOut(auth);
            setIsProfileOpen(false);
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 transition-colors duration-300">
            <header className="sticky top-0 z-10 backdrop-blur-md bg-white/70 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link
                        to="/"
                        className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => dispatch(clearSearch())}
                    >
                        <Sun className="h-6 w-6 text-amber-500" />
                        <h1 className="text-xl font-bold bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent hidden sm:block">
                            WeatherDash
                        </h1>
                    </Link>

                    <div className="flex-1 max-w-md mx-4">
                        <SearchBar />
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => dispatch(toggleUnit())}
                            className="px-3 py-1 rounded-full bg-slate-200 dark:bg-slate-800 text-sm font-medium hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
                        >
                            °{unit === 'celsius' ? 'C' : 'F'}
                        </button>
                        <button
                            onClick={() => dispatch(toggleTheme())}
                            className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                        >
                            {theme === 'dark' ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5" />}
                        </button>

                        <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-800 hidden sm:block mx-1" />

                        {user ? (
                            <div className="relative" ref={profileRef}>
                                <button
                                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                                    className="flex items-center gap-2 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                >
                                    {user.photoURL ? (
                                        <img
                                            src={user.photoURL}
                                            alt={user.displayName || 'User'}
                                            className="h-8 w-8 rounded-full border-2 border-amber-500/20 shadow-sm"
                                        />
                                    ) : (
                                        <div className="h-8 w-8 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                                            <User className="h-4 w-4 text-amber-600" />
                                        </div>
                                    )}
                                    <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-300 ${isProfileOpen ? 'rotate-180' : ''}`} />
                                </button>

                                {isProfileOpen && (
                                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                                        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
                                            <p className="text-sm font-bold truncate">{user.displayName}</p>
                                            <p className="text-xs text-slate-500 truncate">{user.email}</p>
                                        </div>
                                        <div className="p-2">
                                            <button
                                                onClick={handleLogout}
                                                className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-900/10 hover:text-red-600 rounded-xl transition-colors"
                                            >
                                                <div className="p-1.5 bg-red-100 dark:bg-red-900/20 rounded-lg">
                                                    <LogOut className="h-4 w-4 text-red-600" />
                                                </div>
                                                Sign Out
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <button
                                onClick={handleLogin}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold shadow-lg shadow-amber-500/20 transition-all active:scale-95"
                            >
                                <LogIn className="h-4 w-4" />
                                <span className="hidden sm:inline">Sign In</span>
                            </button>
                        )}
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 py-8">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
