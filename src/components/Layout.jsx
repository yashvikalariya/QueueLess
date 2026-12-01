import Sidebar from "./Sidebar";

function Layout({ children }) {
  return (
    <div className="page-layout">
      <Sidebar />

      <div className="page-content">
        {children}
      </div>
    </div>
  );
}

export default Layout;