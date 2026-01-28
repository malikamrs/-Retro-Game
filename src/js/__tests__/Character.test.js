import Character from '../Character';
import Bowman from '../characters/Bowman';
import Swordsman from '../characters/Swordsman';
import Magician from '../characters/Magician';
import Vampire from '../characters/Vampire';
import Undead from '../characters/Undead';
import Daemon from '../characters/Daemon';

describe('Character', () => {
    test('выбрасывает исключение при создании new Character()', () => {
        expect(() => new Character(1)).toThrow('Нельзя создавать экземпляр Character напрямую');
    });

    test('не выбрасывает исключение при создании Bowman', () => {
        expect(() => new Bowman(1)).not.toThrow();
    });

    test('не выбрасывает исключение при создании Swordsman', () => {
        expect(() => new Swordsman(1)).not.toThrow();
    });

    test('не выбрасывает исключение при создании Magician', () => {
        expect(() => new Magician(1)).not.toThrow();
    });

    test('не выбрасывает исключение при создании Vampire', () => {
        expect(() => new Vampire(1)).not.toThrow();
    });

    test('не выбрасывает исключение при создании Undead', () => {
        expect(() => new Undead(1)).not.toThrow();
    });

    test('не выбрасывает исключение при создании Daemon', () => {
        expect(() => new Daemon(1)).not.toThrow();
    });
});

describe('Характеристики персонажей 1-го уровня', () => {
    test('Bowman имеет правильные характеристики', () => {
        const bowman = new Bowman(1);
        expect(bowman.level).toBe(1);
        expect(bowman.attack).toBe(25);
        expect(bowman.defence).toBe(25);
        expect(bowman.health).toBe(50);
        expect(bowman.type).toBe('bowman');
    });

    test('Swordsman имеет правильные характеристики', () => {
        const swordsman = new Swordsman(1);
        expect(swordsman.level).toBe(1);
        expect(swordsman.attack).toBe(40);
        expect(swordsman.defence).toBe(10);
        expect(swordsman.health).toBe(50);
        expect(swordsman.type).toBe('swordsman');
    });

    test('Magician имеет правильные характеристики', () => {
        const magician = new Magician(1);
        expect(magician.level).toBe(1);
        expect(magician.attack).toBe(10);
        expect(magician.defence).toBe(40);
        expect(magician.health).toBe(50);
        expect(magician.type).toBe('magician');
    });

    test('Vampire имеет правильные характеристики', () => {
        const vampire = new Vampire(1);
        expect(vampire.level).toBe(1);
        expect(vampire.attack).toBe(25);
        expect(vampire.defence).toBe(25);
        expect(vampire.health).toBe(50);
        expect(vampire.type).toBe('vampire');
    });

    test('Undead имеет правильные характеристики', () => {
        const undead = new Undead(1);
        expect(undead.level).toBe(1);
        expect(undead.attack).toBe(40);
        expect(undead.defence).toBe(10);
        expect(undead.health).toBe(50);
        expect(undead.type).toBe('undead');
    });

    test('Daemon имеет правильные характеристики', () => {
        const daemon = new Daemon(1);
        expect(daemon.level).toBe(1);
        expect(daemon.attack).toBe(10);
        expect(daemon.defence).toBe(10);
        expect(daemon.health).toBe(50);
        expect(daemon.type).toBe('daemon');
    });
});
