import {expect} from 'chai';
import {afterEach, beforeEach, describe, it} from 'mocha';
import {Game} from '../src/game';

describe('Game', () => {
    const originalLog = console.log;
    let output: string[] = [];
    let game: Game;

    beforeEach(() => {
        output = [];
        console.log = (message: string) => { output.push(message); };
        game = new Game();
    });

    afterEach(() => {
        console.log = originalLog;
    });

    function addPlayers(...names: string[]): void {
        names.forEach(name => game.add(name));
        output.length = 0;
    }

    /** Rolls and returns only the lines printed by that roll. */
    function roll(value: number): string[] {
        output.length = 0;
        game.roll(value);
        return output.slice();
    }

    describe('players', () => {
        it('numbers players in the order they join', () => {
            game.add('Chet');
            game.add('Pat');
            expect(output).to.include('They are player number 2');
        });

        it('refuses to play without players', () => {
            expect(() => game.roll(1)).to.throw('Add at least one player');
        });

        it('starts the first player at location 0', () => {
            addPlayers('Chet', 'Pat');
            expect(roll(1)).to.include("Chet's new location is 1");
        });

        it('passes the turn to the next player and wraps around', () => {
            addPlayers('Chet', 'Pat');
            roll(1);
            game.wasCorrectlyAnswered();
            expect(roll(1)).to.include('Pat is the current player');
            game.wrongAnswer();
            expect(roll(1)).to.include('Chet is the current player');
        });
    });

    describe('movement and questions', () => {
        const categories = ['Pop', 'Science', 'Sports', 'Rock'];

        for (let place = 0; place < 12; place++) {
            const category = categories[place % 4];
            it(`asks a ${category} question at location ${place}`, () => {
                addPlayers('Chet');
                const lines = roll(place === 0 ? 12 : place);
                expect(lines).to.include(`Chet's new location is ${place}`);
                expect(lines).to.include(`${category} Question 0`);
            });
        }

        it('wraps around the board', () => {
            addPlayers('Chet');
            roll(6);
            game.wasCorrectlyAnswered();
            roll(5);
            game.wasCorrectlyAnswered();
            expect(roll(3)).to.include("Chet's new location is 2");
        });

        it('asks questions in order', () => {
            addPlayers('Chet');
            roll(12);
            expect(roll(12)).to.include('Pop Question 1');
        });

        it('reuses questions when a category runs out', () => {
            addPlayers('Chet');
            for (let i = 0; i < 50; i++) {
                roll(12);
            }
            expect(roll(12)).to.include('Pop Question 0');
        });
    });

    describe('coins and winning', () => {
        it('gives one coin for a correct answer', () => {
            addPlayers('Chet');
            roll(1);
            game.wasCorrectlyAnswered();
            expect(output).to.include('Chet now has 1 Gold Coins.');
        });

        it('ends the game at exactly the sixth coin', () => {
            addPlayers('Chet');
            const results: boolean[] = [];
            for (let i = 0; i < 6; i++) {
                roll(1);
                results.push(game.wasCorrectlyAnswered());
            }
            expect(results).to.deep.equal([true, true, true, true, true, false]);
        });
    });

    describe('penalty box', () => {
        beforeEach(() => {
            addPlayers('Chet');
            roll(1);
            game.wrongAnswer();
        });

        it('keeps the player in on an even roll', () => {
            const lines = roll(2);
            expect(lines).to.include('Chet is not getting out of the penalty box');
            expect(lines.join('\n')).not.to.include('new location');
        });

        it('gives no coin to a player who stays in', () => {
            roll(2);
            output.length = 0;
            expect(game.wasCorrectlyAnswered()).to.equal(true);
            expect(output).to.deep.equal([]);
        });

        it('lets the player out and moves them on an odd roll', () => {
            const lines = roll(3);
            expect(lines).to.include('Chet is getting out of the penalty box');
            expect(lines).to.include("Chet's new location is 4");
        });

        it('keeps the player out after getting out', () => {
            roll(3);
            game.wasCorrectlyAnswered();
            expect(roll(2)).to.include("Chet's new location is 6");
        });
    });
});
