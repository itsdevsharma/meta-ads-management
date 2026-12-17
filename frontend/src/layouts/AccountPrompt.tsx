import { Link } from 'react-router-dom';

export function AccountPrompt() {
  return (
    <section className="account-prompt">
      <h2>Select an advertising account</h2>
      <p>
        Choose an account above to use this tool. You can add an account in{' '}
        <Link to="/meta">Meta connections</Link>.
      </p>
    </section>
  );
}
