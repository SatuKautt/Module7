const BOARD_SIZE = 12;
const COINS_TO_WIN = 6;
const QUESTIONS_PER_CATEGORY = 50;
const CATEGORIES = ['Pop', 'Science', 'Sports', 'Rock'];

interface Player {
    name: string;
    place: number;
    purse: number;
    inPenaltyBox: boolean;
}

export class Game {

    private players: Array<Player> = [];
    private currentPlayerIndex: number = 0;
    private questions: { [category: string]: Array<string> } = {};

    constructor() {
        for (const category of CATEGORIES) {
            this.questions[category] = [];
            for (let i = 0; i < QUESTIONS_PER_CATEGORY; i++) {
                this.questions[category].push(category + " Question " + i);
            }
        }
    }

    public add(name: string): boolean {
        this.players.push({name: name, place: 0, purse: 0, inPenaltyBox: false});

        console.log(name + " was added");
        console.log("They are player number " + this.players.length);

        return true;
    }

    public roll(roll: number): void {
        const player = this.currentPlayer();

        console.log(player.name + " is the current player");
        console.log("They have rolled a " + roll);

        if (player.inPenaltyBox) {
            if (roll % 2 === 0) {
                console.log(player.name + " is not getting out of the penalty box");
                return;
            }
            player.inPenaltyBox = false;
            console.log(player.name + " is getting out of the penalty box");
        }

        this.move(player, roll);
        this.askQuestion(this.categoryOf(player.place));
    }

    /** Returns true while the game should continue. */
    public wasCorrectlyAnswered(): boolean {
        const player = this.currentPlayer();

        // Still in the penalty box: no question was asked.
        if (player.inPenaltyBox) {
            this.nextPlayer();
            return true;
        }

        console.log("Answer was correct!!!!");
        player.purse += 1;
        console.log(player.name + " now has " + player.purse + " Gold Coins.");

        const gameContinues = player.purse < COINS_TO_WIN;
        this.nextPlayer();
        return gameContinues;
    }

    /** Returns true because a wrong answer never ends the game. */
    public wrongAnswer(): boolean {
        const player = this.currentPlayer();

        if (!player.inPenaltyBox) {
            console.log("Question was incorrectly answered");
            console.log(player.name + " was sent to the penalty box");
            player.inPenaltyBox = true;
        }

        this.nextPlayer();
        return true;
    }

    private currentPlayer(): Player {
        if (this.players.length === 0) {
            throw new Error("Add at least one player before playing");
        }
        return this.players[this.currentPlayerIndex];
    }

    private nextPlayer(): void {
        this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
    }

    private move(player: Player, roll: number): void {
        player.place = (player.place + roll) % BOARD_SIZE;
        console.log(player.name + "'s new location is " + player.place);
    }

    private categoryOf(place: number): string {
        return CATEGORIES[place % CATEGORIES.length];
    }

    private askQuestion(category: string): void {
        console.log("The category is " + category);
        const deck = this.questions[category];
        const question = deck.shift()!;
        // Used questions go to the bottom so the deck never runs out.
        deck.push(question);
        console.log(question);
    }
}
