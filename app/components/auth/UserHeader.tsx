"use client";
import { useAuth } from "@/app/contexts/AuthContext";
import styles from "./UserHeader.module.css";

export default function UserHeader() {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <div className={styles.userHeader}>
      <div className={styles.userInfo}>
        <div className={styles.userAvatar}>
          {user.username.charAt(0).toUpperCase()}
        </div>
        <span className={styles.username}>{user.username}</span>
      </div>
      <button onClick={logout} className={styles.logoutBtn} title="Sair">
        ⎋
      </button>
    </div>
  );
}
