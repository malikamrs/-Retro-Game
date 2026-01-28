/**
 * Базовый класс, от которого наследуются классы персонажей
 * @property level - уровень персонажа, от 1 до 4
 * @property attack - показатель атаки
 * @property defence - показатель защиты
 * @property health - здоровье персонажа
 * @property type - строка с одним из допустимых значений:
 * swordsman
 * bowman
 * magician
 * daemon
 * undead
 * vampire
 */
export default class Character {
    constructor(level, type = 'generic', attack = 0, defence = 0) {
        if (new.target === Character) {
            throw new Error('Нельзя создавать экземпляр Character напрямую');
        }

        this.level = 1;
        this.attack = attack;
        this.defence = defence;
        this.health = 50;
        this.type = type;

        if (level > 1) {
            for (let i = 1; i < level; i++) {
                this.levelUp();
            }
        }
    }

    levelUp() {
        this.level += 1;
        this.attack = Math.max(this.attack, Math.floor(this.attack * (80 + this.health) / 100));
        this.defence = Math.max(this.defence, Math.floor(this.defence * (80 + this.health) / 100));
        this.health = Math.min(this.health + 80, 100);
    }
}