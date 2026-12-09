import { Link } from 'react-router-dom';
import { api, unwrap } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Notice, PageHeader } from '../components/common/ui';
import PreferencesForm from '../components/recommendations/PreferencesForm';

export default function Lifestyle() {
  const { user, setUser } = useAuth();
  const toast = useToast();

  const save = async (wellness) => {
    const res = await api.patch('/users/me', { wellness });
    setUser(unwrap(res).user);
    toast.success('Preferences saved. Your suggestions have been updated.');
  };

  return (
    <>
      <PageHeader illustrated eyebrow="The rhythms of everyday life" title="Diet & Lifestyle" description="Tell us a little about your routine and goals. We use simple, visible rules to choose general wellness suggestions." />
      <div className="mb-6">
        <Notice title="How this works">
          Suggestions are matched from a curated list using the choices below — there’s no hidden algorithm and no machine learning. They are general educational guidance, not a diet or treatment plan.
          {' '}<Link to="/app/recommendations" className="font-medium underline">View your suggestions</Link>.
        </Notice>
      </div>
      <div className="card max-w-3xl">
        <h2 className="journal-title mb-4">Your routine and goals</h2>
        <PreferencesForm wellness={user.wellness} onSubmit={save} />
      </div>
    </>
  );
}
