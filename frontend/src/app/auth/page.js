import React from 'react';
import Link from 'next/link';
import styles from './auth.module.css';

export default function AuthSelection() {
  return (
    <div className={styles.pageContainer}>
      {/* Background Earth */}
      <div className={styles.earthBg}></div>
      
      <div className={styles.cardsWrapper}>
        
        {/* Founder Box */}
        <div className={`${styles.authCard} ${styles.opBg}`}>
          <div className={styles.content}>
            <div className={styles.logo}>
              <span className={styles.logoText}>For Founders</span>
            </div>
            
            <h2 className={styles.headline}>
              Own Your Data,<br /> Shape <span className={styles.opHeadlineSpan}>Your Startup.</span>
            </h2>
            
            <p className={styles.subhead}>
              From precise tracking to predictive modeling, your startup's survival begins here.
            </p>
            
            <Link href="/signin/founder" className={`${styles.primaryBtn} ${styles.opBtn}`}>
              Founder Sign In
            </Link>
            <div className={styles.signupWrap}>
              Don't have an account? <Link href="/signup" className={`${styles.signupLink} ${styles.opSignupLink}`}>Sign Up</Link>
            </div>
          </div>
        </div>

        {/* Investor Box */}
        <div className={`${styles.authCard} ${styles.invBg}`}>
          <div className={styles.content}>
            <div className={styles.logo}>
              <span className={styles.logoText}>For Investors</span>
            </div>
            
            <h2 className={styles.headline}>
              Build Wealth with<br /><span className={styles.invHeadlineSpan}>Confidence</span>
            </h2>
            
            <p className={styles.subhead}>
              Track your portfolio, see the health of your companies, and uncover hidden risks effortlessly.
            </p>
            
            <Link href="/signin/investor" className={`${styles.primaryBtn} ${styles.invBtn}`}>
              Investor Sign In
            </Link>
            <div className={styles.signupWrap}>
              Don't have an account? <Link href="/signup/investor" className={`${styles.signupLink} ${styles.invSignupLink}`}>Sign Up</Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
