const width = 4;
const height = 4;
const board = document.querySelector(".board");
let moves = 15;
document.querySelector(".moves").innerHTML = `Moves: ${moves}`;

const sym = [
    'img1.png',
    'img2.png',
    'img3.png',
    'img4.png',
    'img5.png',
    'img6.png'
];

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateBoard() {
    for(let i = 0; i < width; i++) {
        for(let j = 0; j < height; j++) {
            let random = randomInt(0, sym.length - 1);
            let y = document.getElementsByClassName(`${i + 1}-${j + 1}-col`)[0];
            
            y.innerHTML = `<img src="${sym[random]}" alt="">`;
            y.addEventListener("click", selectCandy);
        }
    }
}

generateBoard();

let checkFlag = false;


function checkMatches() {
    
    let matchedCandies = new Set(); 

    // 1. MARK ROWS
    for (let i = 0; i < width; i++) {
        for (let j = 0; j < height - 2; j++) {
            let y1 = document.getElementsByClassName(`${i + 1}-${j + 1}-col`)[0];
            let y2 = document.getElementsByClassName(`${i + 1}-${j + 2}-col`)[0];
            let y3 = document.getElementsByClassName(`${i + 1}-${j + 3}-col`)[0];

            if (
                y1.innerHTML == y2.innerHTML &&
                y1.innerHTML == y3.innerHTML
            ) {
            
                matchedCandies.add(y1);
                matchedCandies.add(y2);
                matchedCandies.add(y3);
            }
        }
    }

    // 2. MARK COLUMNS
    for (let i = 0; i < width - 2; i++) {
        for (let j = 0; j < height; j++) {
            let y1 = document.getElementsByClassName(`${i + 1}-${j + 1}-col`)[0];
            let y2 = document.getElementsByClassName(`${i + 2}-${j + 1}-col`)[0];
            let y3 = document.getElementsByClassName(`${i + 3}-${j + 1}-col`)[0];

            if (
                y1.innerHTML == y2.innerHTML &&
                y1.innerHTML == y3.innerHTML
            ) {
                // Add to our list instead of changing them immediately
                matchedCandies.add(y1);
                matchedCandies.add(y2);
                matchedCandies.add(y3);
            }
        }
    }

    // 3. SWEEP (If any matches were found, process them all at once)
    if (matchedCandies.size > 0) {
        checkFlag = true;
        
        // Deduct 1 move per match cycle (prevents draining multiple moves on a T-shape)
        moves = moves - 1;
        document.querySelector(".moves").innerHTML = `Moves: ${moves}`;

        // Turn all marked candies white and swap images
        matchedCandies.forEach(candy => {
            candy.style.backgroundColor = "white";
            candy.innerHTML = `<img src="${sym[randomInt(0, sym.length - 1)]}" alt="">`;
        });
    }
}

// Clear initial pre-existing matches on board generation
do {
    checkFlag = false;
    checkMatches();
} while (checkFlag);

let firstCandy = null;
let secondCandy = null;

function animateSwap(candy1, candy2) {
    return new Promise(resolve => {
        const rect1 = candy1.getBoundingClientRect();
        const rect2 = candy2.getBoundingClientRect();

        const dx = rect2.left - rect1.left;
        const dy = rect2.top - rect1.top;

        candy1.style.transition = 'transform 0.3s ease-in-out';
        candy2.style.transition = 'transform 0.3s ease-in-out';

        candy1.style.transform = `translate(${dx}px, ${dy}px)`;
        candy2.style.transform = `translate(${-dx}px, ${-dy}px)`;

        setTimeout(() => {
            candy1.style.transition = '';
            candy1.style.transform = '';
            candy2.style.transition = '';
            candy2.style.transform = '';
            resolve();
        }, 300); 
    });
}

async function selectCandy(event) {
    if (firstCandy === null) {
        firstCandy = event.target.closest(".col");
        return;
    }

    if (firstCandy === event.target.closest(".col")) {
        firstCandy = null; 
        return;
    }
    
    secondCandy = event.target.closest(".col");
    document.body.style.pointerEvents = 'none';

    await animateSwap(firstCandy, secondCandy);

    let temp = firstCandy.innerHTML;
    firstCandy.innerHTML = secondCandy.innerHTML;
    secondCandy.innerHTML = temp;

    checkFlag = false;
    checkMatches(); // Unified check!

    if (!checkFlag) {
        await animateSwap(firstCandy, secondCandy);
        
        let temp2 = firstCandy.innerHTML;
        firstCandy.innerHTML = secondCandy.innerHTML;
        secondCandy.innerHTML = temp2;
    } else {
        do {
            checkFlag = false;
            checkMatches(); // Unified check handles chain reactions!
        } while (checkFlag);
    }

    firstCandy = null;
    secondCandy = null;
    document.body.style.pointerEvents = 'all';

    let allWhite = true;
    for (let i = 0; i < height; i++) {
        for (let j = 0; j < width; j++) {
            if (document.getElementsByClassName(`${i + 1}-${j + 1}-col`)[0].style.backgroundColor != "white") {
                allWhite = false;
                break;
            }
        }
        if (!allWhite) break;
    }

    setTimeout(() => {
        if (allWhite) {
            alert("Congratulations! You Win!");
        } else if (moves <= 0) {
            alert("Game Over! You Lose!");
        }
    }, 50);
}

function hasPossibleMove() {
    for (let i = 0; i < width; i++) {
        for (let j = 0; j < height; j++) {
            let curr = document.getElementsByClassName(`${i + 1}-${j + 1}-col`)[0];

            if (j < height - 1) {
                let next = document.getElementsByClassName(`${i + 1}-${j + 2}-col`)[0];

                let temp = curr.innerHTML;
                curr.innerHTML = next.innerHTML;
                next.innerHTML = temp;

                checkFlag = false;
                checkMatches();

                temp = curr.innerHTML;
                curr.innerHTML = next.innerHTML;
                next.innerHTML = temp;

                if (checkFlag) {
                    return true;
                }
            }

            if (i < width - 1) {
                let next = document.getElementsByClassName(`${i + 2}-${j + 1}-col`)[0];

                let temp = curr.innerHTML;
                curr.innerHTML = next.innerHTML;
                next.innerHTML = temp;

                checkFlag = false;
                checkMatches();

                temp = curr.innerHTML;
                curr.innerHTML = next.innerHTML;
                next.innerHTML = temp;

                if (checkFlag) {
                    return true;
                }
            }
        }
    }
    return false;
}