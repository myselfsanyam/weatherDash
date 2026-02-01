import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { useAppDispatch, useAppSelector } from './hooks';
import { setUser } from '../features/auth/authSlice';
import { setFavorites } from '../features/settings/settingsSlice';

const AuthListener: React.FC = () => {
    const dispatch = useAppDispatch();
    const favorites = useAppSelector(state => state.settings.favorites);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                dispatch(setUser({
                    uid: user.uid,
                    email: user.email,
                    displayName: user.displayName,
                    photoURL: user.photoURL,
                }));

                try {
                    const userDoc = await getDoc(doc(db, 'users', user.uid));
                    if (userDoc.exists()) {
                        const cloudFavs = userDoc.data().favorites || [];
                        const merged = Array.from(new Set([...favorites, ...cloudFavs]));
                        dispatch(setFavorites(merged));
                    } else {
                        await setDoc(doc(db, 'users', user.uid), { favorites });
                    }
                } catch (e) {
                    console.error("Cloud sync failed", e);
                }
            } else {
                dispatch(setUser(null));
            }
        });

        return () => unsubscribe();
    }, [dispatch]);

    const user = useAppSelector(state => state.auth.user);
    useEffect(() => {
        if (user) {
            const syncToCloud = async () => {
                try {
                    await setDoc(doc(db, 'users', user.uid), { favorites }, { merge: true });
                } catch (e) {
                    console.error("Failed to sync to cloud", e);
                }
            };
            syncToCloud();
        }
    }, [favorites, user]);

    return null;
};

export default AuthListener;
