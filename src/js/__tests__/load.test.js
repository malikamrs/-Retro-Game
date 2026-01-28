import GameController from '../GameController';
import GamePlay from '../GamePlay';
import GameStateService from '../GameStateService';

jest.mock('../GameStateService');

describe('GameController load reaction', () => {
    let gamePlay;
    let stateService;
    let gameController;

    beforeEach(() => {
        jest.clearAllMocks();

        gamePlay = {
            drawUi: jest.fn(),
            redrawPositions: jest.fn(),
        };
        stateService = new GameStateService();
        gameController = new GameController(gamePlay, stateService);

        jest.spyOn(GamePlay, 'showError').mockImplementation(() => { });
    });

    afterEach(() => {
        if (GamePlay.showError.mockRestore) {
            GamePlay.showError.mockRestore();
        }
    });

    test('should show error when loading fails', () => {
        stateService.load.mockImplementation(() => {
            throw new Error('Invalid state');
        });

        gameController.onLoadGame();

        expect(GamePlay.showError).toHaveBeenCalledWith('Не удалось загрузить игру!');
    });

    test('should not show error when loading succeeds', () => {
        stateService.load.mockReturnValue({
            level: 1,
            score: 0,
            positionedCharacters: []
        });

        gameController.onLoadGame();

        expect(GamePlay.showError).not.toHaveBeenCalled();
    });
});
