export default class GameState {
    constructor() {
        this.turn = 'player';
        this.selectedCell = null;
        this.level = 1;
        this.score = 0;
        this.maxScore = 0;
        this.positionedCharacters = [];
    }

    static from(object) {
        if (typeof object === 'object' && object !== null) {
            const state = new GameState();
            Object.assign(state, object);
            return state;
        }
        return null;
    }
}