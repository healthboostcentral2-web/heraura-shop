import React, { useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export const Login = () => {
  const { openModal, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/');
    } else {
      openModal();
      navigate('/');
    }
  }, [user, openModal, navigate]);

  return <div className="h-screen bg-stone-50"></div>;
};