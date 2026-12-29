import {expect} from 'chai';
import {describe, it} from 'mocha';
import {GameRunner} from '../src/game-runner';
import * as fs from 'fs';

let seed = 6;
function seededRandom(min = 0, max = 1): number {
    seed = (seed * 9301 + 49297) % 233280;
    const rnd = seed / 233280;
    return min + rnd * (max - min);
}

function playSeededGames(): string {
    const oldLog = console.log;
    let output = '';
    console.log = (message: string) => { output += message + '\n'; };
    try {
        for (let i = 0; i < 10; i++) {
            seed = i;
            GameRunner.runProgram(seededRandom);
        }
    } finally {
        console.log = oldLog;
    }
    return output;
}

describe('GameRunner', () => {
    it('produces the same output as the golden master', () => {
        const master = fs.readFileSync('master.txt', 'utf8').replace(/\r\n/g, '\n');
        expect(playSeededGames()).to.equal(master);
    });

    it('ends every game with a player holding six coins', () => {
        const lines = playSeededGames().split('\n');
        expect(lines.filter(line => line.indexOf('now has 6 Gold Coins.') >= 0)).to.have.length(10);
    });
});
