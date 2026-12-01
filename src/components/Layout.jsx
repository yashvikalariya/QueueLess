
import Sidebar from "./Sidebar";
import { Outlet } from "react-router-dom";

function Layout({ children }) {
  return (
    <div className="page-layout">
      <Sidebar />

      <div className="page-content">
        {children || <Outlet />}
      </div>
    </div>
  );
}

export default Layout;
