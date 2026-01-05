import React from 'react';
import BlockedUsersList from '../components/BlockedUsersList';
import '../styles/BlockedUsersPage.css';

/**
 * BlockedUsersPage
 * A dedicated page for viewing and managing blocked accounts
 * Similar to Instagram's Settings > Blocked Accounts
 */
const BlockedUsersPage = () => {
  return (
    <div className="blocked-users-page">
      <div className="page-container">
        <BlockedUsersList />
      </div>
    </div>
  );
};

export default BlockedUsersPage;
