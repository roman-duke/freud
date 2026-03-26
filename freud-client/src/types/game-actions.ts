export type GameActions =
  | {
      type: "createRoom";
      payload: {
        id: string;
        username: string;
        role: "host";
      };
    }
  | {
      type: "joinRoom";
      payload: {
        id: string;
        roomId: string;
        username: string;
        role: "player";
      };
    }
  | {
      type: "createQuiz";
      payload: any;
    }
  | {
      type: "submitAnswer";
      payload: any;
    };
