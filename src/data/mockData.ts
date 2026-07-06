import { Class, Student, Story, Message, SchoolEvent, PortfolioItem } from '../types';

export const INITIAL_CLASSES: Class[] = [
  {
    id: 'class_ramos_1',
    name: 'Turma de Prof Ramos',
    teacherId: 'teacher_1',
    teacherName: 'Prof. Ramos',
    studentCount: 4,
    parentCount: 4
  },
  {
    id: 'class_ramos_2',
    name: 'Turma de Ciências 7º A',
    teacherId: 'teacher_1',
    teacherName: 'Prof. Ramos',
    studentCount: 12,
    parentCount: 8
  }
];

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 'student_1',
    name: 'Andrey',
    points: 12,
    classId: 'class_ramos_1',
    parentEmail: 'pai.andrey@email.com',
    parentName: 'Sr. Roberto Santos',
    avatar: {
      bodyColor: '#4CAF50', // green
      eyes: 2,
      mouth: 'smile',
      horns: 2,
      accessory: 'none',
      level: 1
    }
  },
  {
    id: 'student_2',
    name: 'Grabriel',
    points: 24,
    classId: 'class_ramos_1',
    parentEmail: 'mae.gabriel@email.com',
    parentName: 'Sra. Márcia Albuquerque',
    avatar: {
      bodyColor: '#2196F3', // blue
      eyes: 3,
      mouth: 'fangs',
      horns: 1,
      accessory: 'sunglasses',
      level: 2
    }
  },
  {
    id: 'student_3',
    name: 'Hubert',
    points: 42,
    classId: 'class_ramos_1',
    parentEmail: 'pai.hubert@email.com',
    parentName: 'Sr. Daniel Hubert',
    avatar: {
      bodyColor: '#FF9800', // orange
      eyes: 1,
      mouth: 'open',
      horns: 2,
      accessory: 'crown',
      level: 3
    }
  },
  {
    id: 'student_4',
    name: 'Isa',
    points: 8,
    classId: 'class_ramos_1',
    parentEmail: 'mae.isa@email.com',
    parentName: 'Sra. Patrícia Lima',
    avatar: {
      bodyColor: '#9C27B0', // purple
      eyes: 2,
      mouth: 'smile',
      horns: 0,
      accessory: 'party',
      level: 1
    }
  }
];

export const INITIAL_STORIES: Story[] = [
  {
    id: 'story_1',
    classId: 'class_ramos_1',
    className: 'Turma de Prof Ramos',
    teacherName: 'Prof. Ramos',
    content: 'Hoje realizamos uma atividade incrível sobre ecossistemas na horta da escola! 🌎🌱 Todos os alunos trabalharam muito bem em equipe. Parabéns, turma!',
    image: null,
    timestamp: '2026-07-05T14:30:00Z',
    likes: 4,
    comments: [
      {
        id: 'comment_1',
        author: 'Sra. Patrícia Lima',
        role: 'parent',
        text: 'Que maravilhoso ver eles aprendendo na prática! A Isa adorou a atividade.',
        timestamp: '2026-07-05T15:10:00Z'
      },
      {
        id: 'comment_2',
        author: 'Prof. Ramos',
        role: 'teacher',
        text: 'Eles foram super curiosos e participativos, Patrícia!',
        timestamp: '2026-07-05T15:25:00Z'
      }
    ]
  },
  {
    id: 'story_2',
    classId: 'class_ramos_1',
    className: 'Turma de Prof Ramos',
    teacherName: 'Prof. Ramos',
    content: 'Nossa aula de artes foi cheia de criatividade hoje! Os alunos pintaram seus próprios planetas utilizando tintas ecológicas. ✨🎨 Vejam algumas obras nos portfólios individuais!',
    image: null,
    timestamp: '2026-07-03T11:15:00Z',
    likes: 6,
    comments: [
      {
        id: 'comment_3',
        author: 'Sr. Daniel Hubert',
        role: 'parent',
        text: 'Excelente! O Hubert chegou em casa explicando a órbita dos planetas hoje.',
        timestamp: '2026-07-03T12:02:00Z'
      }
    ]
  }
];

export const INITIAL_MESSAGES: Message[] = [
  {
    id: 'msg_1',
    senderId: 'pai.andrey@email.com',
    senderName: 'Sr. Roberto Santos (Pai de Andrey)',
    senderRole: 'parent',
    recipientId: 'teacher_1',
    recipientName: 'Prof. Ramos',
    content: 'Good morning, teacher! Andrey needs to leave 30 minutes earlier today for a dentist appointment. Is that okay?',
    translations: {
      pt: 'Bom dia, professor! Andrey precisa sair 30 minutos mais cedo hoje para uma consulta no dentista. Tudo bem?'
    },
    timestamp: '2026-07-06T08:15:00Z',
    isRead: false
  },
  {
    id: 'msg_2',
    senderId: 'teacher_1',
    senderName: 'Prof. Ramos',
    senderRole: 'teacher',
    recipientId: 'pai.andrey@email.com',
    recipientName: 'Sr. Roberto Santos (Pai de Andrey)',
    content: 'Sem problemas, Roberto! Vou deixá-lo organizado e pronto no horário indicado para facilitar a saída.',
    translations: {
      en: 'No problem, Roberto! I will have him organized and ready at the indicated time to make leaving easier.'
    },
    timestamp: '2026-07-06T08:30:00Z',
    isRead: true
  },
  {
    id: 'msg_3',
    senderId: 'mae.gabriel@email.com',
    senderName: 'Sra. Márcia (Mãe de Gabriel)',
    senderRole: 'parent',
    recipientId: 'teacher_1',
    recipientName: 'Prof. Ramos',
    content: 'Professor, o Gabriel adorou o ponto de empatia que recebeu ontem! Ele ficou muito orgulhoso e me contou sobre ter ajudado o colega que derrubou os lápis.',
    timestamp: '2026-07-05T19:40:00Z',
    isRead: true
  }
];

export const INITIAL_EVENTS: SchoolEvent[] = [
  {
    id: 'event_1',
    title: 'Feira de Ciências 🔬',
    description: 'Apresentação dos projetos de ecologia criados pelos alunos. Todos os pais estão convidados!',
    date: '2026-07-15',
    time: '14:00',
    type: 'event'
  },
  {
    id: 'event_2',
    title: 'Reunião Geral de Pais 📝',
    description: 'Balanço pedagógico do primeiro semestre e planejamento de atividades socioemocionais.',
    date: '2026-07-10',
    time: '19:30',
    type: 'meeting'
  },
  {
    id: 'event_3',
    title: 'Entrega de Projetos 📚',
    description: 'Lembrete: Submissão do portfólio digital sobre sustentabilidade pelo aplicativo do aluno.',
    date: '2026-07-08',
    time: '23:59',
    type: 'reminder',
    classId: 'class_ramos_1'
  }
];

export const INITIAL_PORTFOLIOS: PortfolioItem[] = [
  {
    id: 'port_1',
    studentId: 'student_1',
    studentName: 'Andrey',
    classId: 'class_ramos_1',
    title: 'Meu Desenho da Horta',
    type: 'draw',
    content: 'M 10 50 Q 50 20 90 50 T 90 90 T 10 90 Z (Pintura verde e flores vermelhas com céu azul)',
    timestamp: '2026-07-05T16:00:00Z',
    status: 'approved'
  },
  {
    id: 'port_2',
    studentId: 'student_3',
    studentName: 'Hubert',
    classId: 'class_ramos_1',
    title: 'Sistema Solar Maquete',
    type: 'image',
    content: 'Foto da maquete com planetas de isopor pintados. Destaque para os anéis de Saturno.',
    timestamp: '2026-07-04T10:30:00Z',
    status: 'pending'
  },
  {
    id: 'port_3',
    studentId: 'student_2',
    studentName: 'Grabriel',
    classId: 'class_ramos_1',
    title: 'Como ajudo meus amigos',
    type: 'text',
    content: 'Na escola, eu ajudo meus amigos quando eles estão tristes ou quando precisam de material. Ontem ajudei o Andrey a juntar o estojo que caiu no chão.',
    timestamp: '2026-07-05T18:20:00Z',
    status: 'approved'
  }
];
