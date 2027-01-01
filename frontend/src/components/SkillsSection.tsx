const groups = [
  { name: 'Web Development', skills: ['TypeScript', 'Python', 'React / Next.js', 'Node.js / Express', 'Vue.js / Nuxt.js'] },
  { name: 'AI / ML', skills: ['LightGBM / Time Series Processing', 'Image Processing', 'Natural Language Processing'] },
];

export function SkillsSection() {
  return <section id="skills" className="skill-spread" aria-labelledby="skills-heading">
    <img className="card-art" src="/figs/specialties/AIWebApp.webp" alt="" />
    <h2 id="skills-heading">開発スキル</h2>
    {groups.map(group => <div key={group.name}>
      <h3>{group.name}</h3>
      <ul>{group.skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
    </div>)}
  </section>;
}
