import { Outlet } from 'react-router-dom';
import Header from '../Header/Header';
import './WorkspaceLayout.css';

export const MainLayout = () => (
    <div className="workspace">
        <Header />
        <main className="workspace-container workspace-main">
            <Outlet />
        </main>
    </div>
);

export default MainLayout;
