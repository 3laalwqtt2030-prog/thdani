
import { MatchRoom, GameMode, User } from "../types";

export const MatchService = {
  
  createRoom: (host: User, mode: GameMode): MatchRoom => {
    // Determine max players based on mode
    // SOLO = 1v1 (2 players)
    // DUO = 2v2 (4 players)
    // TRIO = 3v3 (6 players)
    const maxPlayers = mode === GameMode.SOLO ? 2 : mode === GameMode.DUO ? 4 : 6;
    
    return {
      id: Math.floor(Math.random() * 900000 + 100000).toString(),
      hostId: host.id,
      hostName: host.username,
      mode,
      playersCount: 1,
      maxPlayers,
      status: 'waiting',
      isPrivate: false
    };
  },

  getMockRooms: (): MatchRoom[] => {
    return [
      {
        id: '803-453',
        hostId: 'u1',
        hostName: 'saeed1301',
        mode: GameMode.SOLO,
        playersCount: 1,
        maxPlayers: 2,
        status: 'waiting',
        isPrivate: false
      },
      {
        id: '387-880',
        hostId: 'u2',
        hostName: 'Faisal',
        mode: GameMode.SOLO,
        playersCount: 1,
        maxPlayers: 2,
        status: 'waiting',
        isPrivate: false
      },
      {
        id: '052-072',
        hostId: 'u3',
        hostName: 'زوزه',
        mode: GameMode.DUO,
        playersCount: 3,
        maxPlayers: 4,
        status: 'waiting',
        isPrivate: false
      },
      {
        id: '683-264',
        hostId: 'u4',
        hostName: 'Fisal-',
        mode: GameMode.TRIO,
        playersCount: 6,
        maxPlayers: 6,
        status: 'playing',
        isPrivate: true
      },
      {
        id: '987-686',
        hostId: 'u5',
        hostName: 'JOJO',
        mode: GameMode.DUO,
        playersCount: 4,
        maxPlayers: 4,
        status: 'playing',
        isPrivate: false
      },
      {
        id: '112-334',
        hostId: 'u6',
        hostName: 'TeamLegends',
        mode: GameMode.TRIO,
        playersCount: 5,
        maxPlayers: 6,
        status: 'waiting',
        isPrivate: false
      }
    ];
  }
};
