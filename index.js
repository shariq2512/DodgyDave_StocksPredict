import { dates } from "./utils/date.js";

import OpenAI from "https://esm.sh/openai@6.10.0?bundle";

const OPENAI_API_KEY = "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"
const POLYGON_API_KEY = "9e9Xz5T_vOJItXTPbSqG4c86qXFZEnEI"

const tickerSet = new Set()

const tickerLabel = document.getElementsByTagName('label')[0]
const generateBtn = document.querySelector('.generate-report-btn')
const actionPanel = document.querySelector('.action-panel')
const loadingPanel = document.querySelector('.loading-panel')
const outputPanel = document.querySelector('.output-panel')
const apiMessage = document.querySelector('.api-message')


document.querySelector(".add-ticker-btn").addEventListener("click", (e) => {
    e.preventDefault()

    const tickerInput = document.getElementById("ticker-input")
    const newTickerInput = tickerInput.value.trim().toUpperCase()

    if(newTickerInput.length < 3) {
        showError('You must add at least one ticker. A ticker is a 3 letter or more code for a stock. E.g TSLA for Tesla.')
        return
    }

    if(tickerSet.has(newTickerInput)) {
        showError('Ticker already added!')
        return
    }

    generateBtn.disabled = false
    tickerInput.value = ''
    tickerSet.add(newTickerInput)
    clearError()
    renderTickers()
})

function renderTickers() {
    const tickersDiv = document.querySelector('.ticker-choice-display')
    tickersDiv.innerHTML = ''

    tickerSet.forEach(ticker => {
        const tickersSpan = document.createElement('span')
        tickersSpan.textContent = ticker
        tickersSpan.classList.add('ticker')
        tickersDiv.appendChild(tickersSpan)
    })
}

function showError(message) {
    tickerLabel.textContent = message
    tickerLabel.style.color = 'red'
}

function clearError() {
    tickerLabel.textContent = 'Add up to 3 stock tickers below to get a super accurate stock predictions report👇'
    tickerLabel.style.color = ''
}

generateBtn.addEventListener("click", fetchStockData)

async function fetchStockData(){
    actionPanel.style.display = 'none'
    loadingPanel.style.display = 'flex'

    try {
        const tickersArr = [...tickerSet]
        const stockData = await Promise.all(tickersArr.map(async (ticker) => {
            const url = `https://api.massive.com/v2/aggs/ticker/${ticker}/range/1/day/${dates.startDate}/${dates.endDate}?&apiKey=${POLYGON_API_KEY}`
            const response = await fetch(url)
            const data = await response.text()
            const status = response.status
            if(status === 200){
                apiMessage.textContent = "Creating report..."
                return data
            } else {
                loadingPanel.textContent = "There was an error fetching stock data."
            }
        }))
        fetchReport(stockData)

    } catch (err) {
        console.error("Error: ", err)
    }
}

async function fetchReport(data) {
    const messages = [
        {
            role: 'system',
            content: `You are a trading guru. Given data on share prices over the past 3 days, write a report of no more than 150 words describing the stocks performance and recommending whether to buy, hold or sell. Use the examples provided between ### to set the style your response. `
        },
        {
            role: 'user',
            content: `${data}
            ###
            OK baby, hold on tight! You are going to haate this! Over the past three days, Tesla (TSLA) shares have plummetted. The stock opened at $223.98 and closed at $202.11 on the third day, with some jumping around in the meantime. This is a great time to buy, baby! But not a great time to sell! But I'm not done! Apple (AAPL) stocks have gone stratospheric! This is a seriously hot stock right now. They opened at $166.38 and closed at $182.89 on day three. So all in all, I would hold on to Tesla shares tight if you already have them - they might bounce right back up and head to the stars! They are volatile stock, so expect the unexpected. For APPL stock, how much do you need the money? Sell now and take the profits or hang on and wait for more! If it were me, I would hang on because this stock is on fire right now!!! Apple are throwing a Wall Street party and y'all invited!
            ###
            Apple (AAPL) is the supernova in the stock sky – it shot up from $150.22 to a jaw-dropping $175.36 by the close of day three. We’re talking about a stock that’s hotter than a pepper sprout in a chilli cook-off, and it’s showing no signs of cooling down! If you’re sitting on AAPL stock, you might as well be sitting on the throne of Midas. Hold on to it, ride that rocket, and watch the fireworks, because this baby is just getting warmed up! Then there’s Meta (META), the heartthrob with a penchant for drama. It winked at us with an opening of $142.50, but by the end of the thrill ride, it was at $135.90, leaving us a little lovesick. It’s the wild horse of the stock corral, bucking and kicking, ready for a comeback. META is not for the weak-kneed So, sugar, what’s it going to be? For AAPL, my advice is to stay on that gravy train. As for META, keep your spurs on and be ready for the rally.
            ###
            `
        }
    ]

    try {
        const openai = new OpenAI({
            apiKey: OPENAI_API_KEY,
            dangerouslyAllowBrowser: true
        })

        const response = await openai.chat.completions.create({
            model: 'gpt-4.1-mini',
            messages: messages
        })
        renderReport(response.choices[0].message.content)
    } catch (err) {
        console.log('Error:', err)
        loadingPanel.textContent = 'Unable to access AI. Please refresh and try again'
    }
}

function renderReport(output) {
    loadingPanel.style.display = 'none'
    const reportPara = document.createElement('p')
    reportPara.textContent = output
    outputPanel.appendChild(reportPara)
    outputPanel.style.display = 'flex'
    
}