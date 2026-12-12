import { Github } from 'lucide-react';

type Developer = {
  name: string;
  username: string;
  profileUrl: string;
  image: string;
};

const professor: Developer = {
  name: 'Adriano de Melo França',
  username: 'adrianohmf',
  profileUrl: 'https://github.com/adrianohmf',
  image: '/images/developers/adriano-franca.png',
};

const students: Developer[] = [
  {
    name: 'Letícia Dias',
    username: 'Letdiasc',
    profileUrl: 'https://github.com/Letdiasc',
    image: '/images/developers/leticia-dias.png',
  },
  {
    name: 'Claudiane Rodrigues',
    username: 'RodriguesClaudiane',
    profileUrl: 'https://github.com/RodriguesClaudiane',
    image: '/images/developers/claudiane-rodrigues.png',
  },
  {
    name: 'Pedro Xavier',
    username: 'PdrVinicius',
    profileUrl: 'https://github.com/PdrVinicius',
    image: '/images/developers/pedro-xavier.png',
  },
];

function DeveloperAvatar({ developer }: { developer: Developer }) {
  return (
    <img
      className="developer-avatar"
      src={developer.image}
      alt={`Foto de perfil de ${developer.name}`}
    />
  );
}

function GitHubProfile({ developer }: { developer: Developer }) {
  return (
    <a
      className="developer-github"
      href={developer.profileUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`GitHub de ${developer.name}: ${developer.username}`}
    >
      <Github size={17} aria-hidden="true" />
      @{developer.username}
    </a>
  );
}

export function DevelopersPage() {
  return (
    <div className="page-content developers-page">
      <header className="developers-heading">
        <p className="eyebrow">QUEM ESTÁ POR TRÁS DO NYXBOOK</p>
        <h1>Desenvolvedores</h1>
        <p>Conheça o professor orientador e os alunos do projeto.</p>
      </header>

      <section
        className="professor-section"
        aria-labelledby="professor-heading"
      >
        <article className="developer-card professor-card">
          <DeveloperAvatar developer={professor} />
          <span className="developer-role">Professor orientador</span>
          <h2 id="professor-heading">{professor.name}</h2>
          <GitHubProfile developer={professor} />
        </article>
      </section>

      <section className="students-section" aria-labelledby="students-heading">
        <h2 id="students-heading">Alunos</h2>
        <div className="student-grid">
          {students.map((student) => (
            <article className="developer-card student-card" key={student.username}>
              <DeveloperAvatar developer={student} />
              <h3>{student.name}</h3>
              <GitHubProfile developer={student} />
            </article>
          ))}
        </div>
      </section>

      <footer className="developers-attribution">
        <p>
          Projeto desenvolvido pelos alunos do{' '}
          <strong>IFPE - Campus Igarassu</strong> para a disciplina de{' '}
          <strong>Administração Avançada de Sistemas Operacionais</strong>.
        </p>
      </footer>
    </div>
  );
}
