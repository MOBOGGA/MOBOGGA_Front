import React, { Component, Suspense } from "react";
import styles from "../styles/Loading.module.css";

// 페이지를 받지 못했을 때 화면 전체가 비지 않도록 안내를 보여준다
class PageErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps) {
    // 다른 페이지로 이동하면 다시 시도한다
    if (this.state.hasError && prevProps.pathname !== this.props.pathname) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className={styles.error}>
        <div className={styles.errorIcon}>⚠️</div>
        <div className={styles.errorMessage}>페이지를 불러오지 못했습니다.</div>
        <button
          onClick={() => window.location.reload()}
          className={styles.retryBtn}
        >
          다시 시도
        </button>
      </div>
    );
  }
}

const PageLoading = () => (
  <div className={styles.loading}>
    <div className={styles.loadingSpinner}></div>
    <div className={styles.loadingText}>
      페이지를 불러오고 있습니다
      <span className={styles.loadingDots}>...</span>
    </div>
  </div>
);

// 나눠 받는 페이지를 감싼다
const PageLoader = ({ pathname, children }) => (
  <PageErrorBoundary pathname={pathname}>
    <Suspense fallback={<PageLoading />}>{children}</Suspense>
  </PageErrorBoundary>
);

export default PageLoader;
