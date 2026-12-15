import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useParticipant } from '../../context/ParticipantContext';

export function HuntRedirectPage() {
  const { state, loading } = useParticipant();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!state?.participant) {
      navigate('/register', { replace: true });
      return;
    }
    if (!state.attempt || state.attempt.status === 'not_started') {
      navigate('/instructions', { replace: true });
      return;
    }
    if (state.attempt.status === 'completed') {
      navigate('/hunt/congratulations', { replace: true });
      return;
    }
    if (
      state.attempt.status === 'time_expired' ||
      state.attempt.status === 'eliminated' ||
      state.attempt.status === 'disqualified'
    ) {
      navigate('/result', { replace: true });
      return;
    }
    navigate(`/hunt/round-${state.attempt.current_round}`, { replace: true });
  }, [loading, state, navigate]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#09090A] font-display text-xs text-[#FFAB69]">
      LOCATING ACTIVE ROUND...
    </div>
  );
}
