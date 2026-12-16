import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../Header/Header';
import SignUp from '../UserSignUp/SignUp';
import './WorkspaceLayout.css';
import './ManagementWorkspace.css';

export interface WorkspaceContext {
    openInvitation: () => void;
    invitationRevision: number;
}

export const MainLayout = () => {
    const [invitationOpen, setInvitationOpen] = useState(false);
    const [invitationRevision, setInvitationRevision] = useState(0);
    const openInvitation = () => setInvitationOpen(true);
    const context: WorkspaceContext = { openInvitation, invitationRevision };

    return (
        <div className="workspace">
            <Header onInvite={openInvitation} />
            <main className="workspace-container workspace-main">
                <Outlet context={context} />
            </main>
            <SignUp
                open={invitationOpen}
                onClose={() => setInvitationOpen(false)}
                onCreated={() => setInvitationRevision((revision) => revision + 1)}
            />
        </div>
    );
};

export default MainLayout;
