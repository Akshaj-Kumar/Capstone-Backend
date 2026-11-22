import React from 'react';

const StatusBadge = ({ status, type = 'general' }) => {
  if (!status) return null;

  const normalized = status.toLowerCase();

  let badgeClass = 'badge-secondary';
  let label = status;

  if (normalized === 'available') {
    badgeClass = 'badge-available';
    label = 'Available for Adoption';
  } else if (normalized === 'pending') {
    badgeClass = 'badge-pending';
    label = 'Application Pending';
  } else if (normalized === 'adopted') {
    badgeClass = 'badge-adopted';
    label = 'Adopted';
  } else if (normalized === 'approved') {
    badgeClass = 'badge-approved';
    label = 'Approved';
  } else if (normalized === 'rejected') {
    badgeClass = 'badge-rejected';
    label = 'Rejected';
  } else if (normalized === 'fully vaccinated') {
    badgeClass = 'badge-vaccinated';
    label = 'Fully Vaccinated';
  } else if (normalized === 'partially vaccinated') {
    badgeClass = 'badge-partially-vaccinated';
    label = 'Partially Vaccinated';
  } else if (normalized === 'not vaccinated') {
    badgeClass = 'badge-not-vaccinated';
    label = 'Not Vaccinated';
  }

  return <span className={`badge ${badgeClass}`}>{label}</span>;
};

export default StatusBadge;
