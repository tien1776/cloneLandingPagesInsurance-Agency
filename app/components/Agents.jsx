'use client';

import { useStore } from './StoreProvider';
import { useLanguage } from '../i18n/LanguageProvider';
import { formatMessage } from '../i18n/dictionary';

const AGENTS = [
  { name: 'Maya Reyes', firstName: 'Maya', img: '/assets/person-maya.jpg', rating: '4.9' },
  { name: 'Daniel Brooks', firstName: 'Daniel', img: '/assets/person-daniel.jpg', rating: '4.8' },
  { name: 'Sofia Bennett', firstName: 'Sofia', img: '/assets/person-sofia.jpg', rating: '4.9' },
];

export default function Agents() {
  const { requestAgent } = useStore();
  const { copy } = useLanguage();
  const t = copy.agents;

  return (
    <section className="section agents" id="agents" aria-labelledby="agentsTitle">
      <div className="container">
        <div className="section-head section-head--center" data-reveal="">
          <p className="eyebrow"><span className="eyebrow-dot" aria-hidden="true" />{t.eyebrow}</p>
          <h2 className="h2" id="agentsTitle">{t.title}<span className="amber">.</span></h2>
          <p className="lead">{t.lead}</p>
        </div>

        <div className="agent-grid">
          {AGENTS.map((agent) => {
            const person = t.people[agent.firstName];
            return (
              <article key={agent.name} className="agent-card" data-reveal="">
                <div className="agent-photo">
                  <img src={agent.img} alt={person.alt} loading="lazy" width="640" height="760" />
                  <span className="agent-tag">{person.tag}</span>
                </div>
                <div className="agent-body">
                  <div className="agent-head">
                    <div>
                      <h3>{agent.name}</h3>
                      <p>{person.meta}</p>
                    </div>
                    <span className="agent-rating"><span aria-hidden="true">★</span> {agent.rating}</span>
                  </div>
                  <p className="agent-quote">{person.quote}</p>
                  <a className="text-link" href="#quote" data-agent={agent.name} onClick={() => requestAgent(agent.name)}>
                    {formatMessage(t.askFor, { name: agent.firstName })} <svg className="icon" aria-hidden="true"><use href="#i-arrow-right" /></svg>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
