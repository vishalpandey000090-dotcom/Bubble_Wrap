  // Initialize Web Speech API
        const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
        const synthesis = window.speechSynthesis;
        recognition.continuous = true;
        recognition.interimResults = false;
        let isListening = false;
        let isActivated = false;
        let historyLog = [];

        // DOM elements
        const startBtn = document.getElementById('startBtn');
        const status = document.getElementById('status');
        const micIcon = document.getElementById('micIcon');
        const transcript = document.getElementById('transcript');
        const responseEl = document.getElementById('response');
        const historyEl = document.getElementById('history');

        // Configure speech recognition
        recognition.lang = 'en-US';
        recognition.onstart = () => {
            status.innerHTML = isActivated ? '<span class="mr-2">🎙️</span> Listening for commands...' : '<span class="mr-2">🎤</span> Say "Bubble Wrap" to activate';
            micIcon.classList.add('animate-pulse');
        };
        recognition.onend = () => {
            micIcon.classList.remove('animate-pulse');
            if (isListening) recognition.start();
        };

        recognition.onresult = (event) => {
            const last = event.results.length - 1;
            const text = event.results[last][0].transcript.trim().toLowerCase();
            transcript.textContent = `Heard: ${text}`;
            responseEl.textContent = '';
            addToHistory(`You: ${text}`);

            if (!isActivated && text.includes('bubble wrap')) {
                isActivated = true;
                speak('Bubble Wrap is ready! How can I help you today?');
                status.innerHTML = '<span class="mr-2">🎙️</span> Listening for commands...';
                return;
            }

            if (isActivated) {
                processCommand(text);
            }
        };

        // Start/Stop listening
        startBtn.addEventListener('click', () => {
            if (!isListening) {
                try {
                    recognition.start();
                    isListening = true;
                    startBtn.textContent = 'Stop Listening';
                    startBtn.classList.remove('bg-blue-600', 'hover:bg-blue-700');
                    startBtn.classList.add('bg-red-600', 'hover:bg-red-700');
                } catch (e) {
                    speak('Microphone access denied. Please allow microphone permissions.');
                }
            } else {
                recognition.stop();
                isListening = false;
                isActivated = false;
                startBtn.textContent = 'Start Listening';
                startBtn.classList.remove('bg-red-600', 'hover:bg-red-700');
                startBtn.classList.add('bg-blue-600', 'hover:bg-blue-700');
                status.innerHTML = '<span class="mr-2">🎤</span> Say "Bubble Wrap" to activate';
                transcript.textContent = '';
                responseEl.textContent = '';
            }
        });

        // Process voice commands
        function processCommand(command) {
            addToHistory(`Command: ${command}`);
            if (command.includes('stop') || command.includes('deactivate') || command.includes('turn off')) {
                speak('Goodbye! Bubble Wrap deactivating.');
                recognition.stop();
                isListening = false;
                isActivated = false;
                startBtn.textContent = 'Start Listening';
                startBtn.classList.remove('bg-red-600', 'hover:bg-red-700');
                startBtn.classList.add('bg-blue-600', 'hover:bg-blue-700');
                status.innerHTML = '<span class="mr-2">🎤</span> Say "Bubble Wrap" to activate';
                transcript.textContent = '';
                responseEl.textContent = '';
                return;
            }

            // Open platforms (expanded)
            if (command.includes('open')) {
                const site = command.replace('open', '').trim().toLowerCase();
                let url = '';
                const sites = {
                    'youtube': 'https://www.youtube.com',
                    'google': 'https://www.google.com',
                    'x': 'https://x.com',
                    'twitter': 'https://x.com',
                    'github': 'https://github.com',
                    'facebook': 'https://www.facebook.com',
                    'instagram': 'https://www.instagram.com',
                    'netflix': 'https://www.netflix.com',
                    'amazon': 'https://www.amazon.com',
                    'reddit': 'https://www.reddit.com',
                    'wikipedia': 'https://www.wikipedia.org',
                    'linkedin': 'https://www.linkedin.com',
                    'spotify': 'https://open.spotify.com',
                    'apple': 'https://www.apple.com',
                    'microsoft': 'https://www.microsoft.com',
                    'yahoo': 'https://www.yahoo.com',
                    'bing': 'https://www.bing.com',
                    'tiktok': 'https://www.tiktok.com',
                    'pinterest': 'https://www.pinterest.com',
                    'ebay': 'https://www.ebay.com',
                    'whatsapp': 'https://web.whatsapp.com',
                    'gmail': 'https://mail.google.com',
                    'zoom': 'https://zoom.us',
                    'discord': 'https://discord.com/app',
                    'twitch': 'https://www.twitch.tv',
                    'stackoverflow': 'https://stackoverflow.com'
                };
                const siteKey = Object.keys(sites).find(key => site.includes(key));
                if (siteKey) {
                    url = sites[siteKey];
                    const newWindow = window.open(url, '_blank');
                    if (newWindow && !newWindow.closed) {
                        speak(`Opening ${siteKey}.`);
                        responseEl.textContent = `Opened ${siteKey}`;
                    } else {
                        speak('Popup blocked. Allow popups or click: ' + url);
                        responseEl.textContent = 'Popup blocked - click: ' + url;
                    }
                } else {
                    speak('Unsupported platform. Try YouTube, Google, Facebook, etc.');
                    responseEl.textContent = 'Unsupported platform';
                }
                return;
            }

            // Web search
            if (command.includes('search for') || command.includes('search')) {
                const query = command.replace(/search for|search/, '').trim();
                const url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
                const newWindow = window.open(url, '_blank');
                if (newWindow && !newWindow.closed) {
                    speak(`Searching for ${query}.`);
                    responseEl.textContent = `Searching: ${query}`;
                } else {
                    speak('Popup blocked. Click: ' + url);
                    responseEl.textContent = 'Popup blocked - click: ' + url;
                }
                return;
            }

            // Set timer
            if (command.includes('set timer') || command.includes('timer for')) {
                const timeMatch = command.match(/(\d+)\s*(minute|second|minutes|seconds|hour|hours)/);
                if (timeMatch) {
                    const time = parseInt(timeMatch[1]);
                    let unit = timeMatch[2].startsWith('minute') ? 'minute' : timeMatch[2].startsWith('hour') ? 'hour' : 'second';
                    let seconds = unit === 'minute' ? time * 60 : unit === 'hour' ? time * 3600 : time;
                    setTimer(seconds, `${time} ${unit}`);
                    speak(`Timer set for ${time} ${unit}.`);
                    responseEl.textContent = `Timer set for ${time} ${unit}`;
                } else {
                    speak('Invalid time format.');
                    responseEl.textContent = 'Invalid timer';
                }
                return;
            }

            // Set alarm
            if (command.includes('set alarm') || command.includes('alarm for')) {
                const timeMatch = command.match(/(\d{1,2}):?(\d{2})?\s*(am|pm)/i);
                if (timeMatch) {
                    const hours = parseInt(timeMatch[1]);
                    const minutes = timeMatch[2] ? parseInt(timeMatch[2]) : 0;
                    const period = timeMatch[3].toLowerCase();
                    setAlarm(hours, minutes, period);
                    speak(`Alarm set for ${hours}:${minutes.toString().padStart(2, '0')} ${period.toUpperCase()}.`);
                    responseEl.textContent = `Alarm set for ${hours}:${minutes.toString().padStart(2, '0')} ${period.toUpperCase()}`;
                } else {
                    speak('Invalid alarm format.');
                    responseEl.textContent = 'Invalid alarm';
                }
                return;
            }

            // Current time in IST
            if (command.includes('what time') || command.includes('current time')) {
                const now = new Date();
                const time = now.toLocaleTimeString('en-US', { hour12: true, timeZone: 'Asia/Kolkata' });
                speak(`The current time is ${time} IST.`);
                responseEl.textContent = `Time: ${time} IST`;
                return;
            }

            // Current date in IST
            if (command.includes('what date') || command.includes('today\'s date')) {
                const now = new Date();
                const date = now.toLocaleDateString('en-US', { timeZone: 'Asia/Kolkata' });
                speak(`Today's date is ${date}.`);
                responseEl.textContent = `Date: ${date}`;
                return;
            }

            // Weather
            if (command.includes('weather in') || command.includes('weather for')) {
                const city = command.replace(/weather in|weather for/, '').trim();
                const apiKey = 'YOUR_OPENWEATHERMAP_API_KEY';
                if (apiKey === 'YOUR_OPENWEATHERMAP_API_KEY') {
                    speak('Set your OpenWeatherMap API key in the code.');
                    responseEl.textContent = 'API key needed';
                    return;
                }
                fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`)
                    .then(res => res.json())
                    .then(data => {
                        if (data.cod === 200) {
                            const weather = `In ${data.name}, it's ${data.weather[0].description} at ${data.main.temp}°C, humidity ${data.main.humidity}%.`;
                            speak(weather);
                            responseEl.textContent = weather;
                        } else {
                            speak('Weather fetch failed.');
                            responseEl.textContent = 'Weather failed';
                        }
                    })
                    .catch(() => {
                        speak('Weather error.');
                        responseEl.textContent = 'Weather error';
                    });
                return;
            }

            // Calculations
            if (command.includes('calculate') || command.includes('what is') && !command.includes('weather') && !command.includes('who is')) {
                const expression = command.replace(/calculate|what is|how much is/, '').trim().replace(/times/g, '*').replace(/divided by/g, '/').replace(/plus/g, '+').replace(/minus/g, '-');
                try {
                    const result = eval(expression);
                    if (typeof result === 'number' && isFinite(result)) {
                        speak(`Result is ${result}.`);
                        responseEl.textContent = `Result: ${result}`;
                    } else {
                        speak('Invalid calculation.');
                        responseEl.textContent = 'Invalid';
                    }
                } catch {
                    speak('Calculation error.');
                    responseEl.textContent = 'Error';
                }
                return;
            }

            // Jokes
            if (command.includes('tell me a joke') || command.includes('joke')) {
                const jokes = ['Why did the scarecrow win an award? Outstanding in his field!', 'Fake spaghetti is an impasta!', 'Skeletons don\'t fight; no guts!'];
                const joke = jokes[Math.floor(Math.random() * jokes.length)];
                speak(joke);
                responseEl.textContent = joke;
                return;
            }

            // Facts
            if (command.includes('tell me a fact') || command.includes('random fact')) {
                const facts = ['Honey never spoils.', 'Octopuses have three hearts.', 'Shortest war: 38 minutes.'];
                const fact = facts[Math.floor(Math.random() * facts.length)];
                speak(fact);
                responseEl.textContent = fact;
                return;
            }

            // Music control (simulated, or open YouTube)
            if (command.includes('play music') || command.includes('play song')) {
                const query = command.replace(/play music|play song/, '').trim() || 'relaxing music';
                const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
                window.open(url, '_blank');
                speak('Playing music on YouTube.');
                responseEl.textContent = 'Playing music';
                return;
            }
            if (command.includes('pause music') || command.includes('stop music')) {
                speak('Music paused.');
                responseEl.textContent = 'Music paused';
                return;
            }

            // General knowledge
            if (command.includes('who is') || command.includes('what is') || command.includes('tell me about')) {
                const query = command.replace(/who is|what is|tell me about/, '').trim();
                fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`)
                    .then(res => res.json())
                    .then(data => {
                        const summary = data.extract ? data.extract.substring(0, 200) + '...' : 'No info found.';
                        speak(summary);
                        responseEl.textContent = summary;
                    })
                    .catch(() => {
                        speak('Fetch error.');
                        responseEl.textContent = 'Error';
                    });
                return;
            }

            // Latest news
            if (command.includes('latest news') || command.includes('news about')) {
                const topic = command.replace(/latest news|news about/, '').trim() || 'top-headlines';
                fetch(`https://news.google.com/rss/topics/${topic === 'top-headlines' ? '' : 'search?q=' + encodeURIComponent(topic) + '&'}?hl=en-US&gl=US&ceid=US:en`)
                    .then(res => res.text())
                    .then(str => new DOMParser().parseFromString(str, 'text/xml'))
                    .then(data => {
                        const items = data.querySelectorAll('item');
                        let news = 'Latest news: ';
                        for (let i = 0; i < Math.min(3, items.length); i++) {
                            news += items[i].querySelector('title').textContent + '. ';
                        }
                        speak(news || 'No news found.');
                        responseEl.textContent = news || 'No news';
                    })
                    .catch(() => {
                        speak('News error.');
                        responseEl.textContent = 'Error';
                    });
                return;
            }

            // Translations
            if (command.includes('translate')) {
                const match = command.match(/translate (.+) to (.+)/i);
                if (match) {
                    const text = match[1];
                    const lang = match[2].toLowerCase();
                    fetch('https://libretranslate.de/translate', {
                        method: 'POST',
                        body: JSON.stringify({ q: text, source: 'en', target: lang }),
                        headers: { 'Content-Type': 'application/json' }
                    })
                        .then(res => res.json())
                        .then(data => {
                            const translated = data.translatedText || 'Translation failed.';
                            speak(`Translation: ${translated}`);
                            responseEl.textContent = translated;
                        })
                        .catch(() => {
                            speak('Translation error.');
                            responseEl.textContent = 'Error';
                        });
                } else {
                    speak('Say "translate [text] to [language]".');
                    responseEl.textContent = 'Invalid format';
                }
                return;
            }

            // Directions
            if (command.includes('directions to') || command.includes('navigate to')) {
                const place = command.replace(/directions to|navigate to/, '').trim();
                const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
                window.open(url, '_blank');
                speak(`Getting directions to ${place}.`);
                responseEl.textContent = `Directions to ${place}`;
                return;
            }

            // Reminders
            if (command.includes('set reminder')) {
                const match = command.match(/set reminder (.+) in (\d+) (minute|hour)s?/i);
                if (match) {
                    const message = match[1];
                    const time = parseInt(match[2]);
                    const unit = match[3];
                    const seconds = unit === 'minute' ? time * 60 : time * 3600;
                    setReminder(message, seconds);
                    speak(`Reminder set for ${message} in ${time} ${unit}s.`);
                    responseEl.textContent = `Reminder set`;
                } else {
                    speak('Say "set reminder [message] in [time] minutes".');
                    responseEl.textContent = 'Invalid';
                }
                return;
            }

            // Shopping list
            if (command.includes('add to shopping list')) {
                const item = command.replace('add to shopping list', '').trim();
                let list = JSON.parse(localStorage.getItem('shoppingList') || '[]');
                list.push(item);
                localStorage.setItem('shoppingList', JSON.stringify(list));
                speak(`${item} added to shopping list.`);
                responseEl.textContent = `${item} added`;
                return;
            }
            if (command.includes('show shopping list')) {
                let list = JSON.parse(localStorage.getItem('shoppingList') || '[]');
                const items = list.join(', ') || 'Empty list.';
                speak(`Shopping list: ${items}`);
                responseEl.textContent = `List: ${items}`;
                return;
            }

            // Smart home simulation
            if (command.includes('turn on lights')) {
                speak('Lights turned on (simulated).');
                responseEl.textContent = 'Lights on';
                return;
            }
            if (command.includes('turn off lights')) {
                speak('Lights turned off (simulated).');
                responseEl.textContent = 'Lights off';
                return;
            }

            // Default
            speak('Command not recognized. Try weather, news, translations, reminders, etc.');
            responseEl.textContent = 'Not recognized';
        }

        // Helper functions
        function setTimer(seconds, label) {
            setTimeout(() => {
                speak(`${label} timer finished!`);
                alert(`${label} timer finished!`);
            }, seconds * 1000);
        }

        function setAlarm(hours, minutes, period) {
            const now = new Date();
            let alarmTime = new Date();
            let adjustedHours = hours;
            if (period === 'pm' && hours < 12) adjustedHours += 12;
            if (period === 'am' && hours === 12) adjustedHours = 0;
            alarmTime.setHours(adjustedHours, minutes, 0, 0);
            if (alarmTime < now) alarmTime.setDate(alarmTime.getDate() + 1);
            const timeToAlarm = alarmTime - now;
            setTimeout(() => {
                speak('Alarm ringing!');
                alert('Alarm triggered!');
            }, timeToAlarm);
        }

        function setReminder(message, seconds) {
            setTimeout(() => {
                speak(`Reminder: ${message}`);
                alert(`Reminder: ${message}`);
            }, seconds * 1000);
        }

        function speak(text) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'en-US';
            synthesis.speak(utterance);
            addToHistory(`Bubble Wrap: ${text}`);
        }

        function addToHistory(entry) {
            historyLog.push(entry);
            historyEl.innerHTML = historyLog.join('<br>');
        }

        // Load shopping list/reminders if any
        window.onload = () => {
            // Load from localStorage if needed
        };

        // Browser compatibility
        if (!window.SpeechRecognition && !window.webkitSpeechRecognition) {
            speak('Voice recognition not supported. Use Chrome/Edge/Safari.');
            startBtn.disabled = true;
            status.textContent = 'Not supported';
        }