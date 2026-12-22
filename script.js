const file = document.getElementById("file");
const audio = document.getElementById("audio");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', function () {
	canvas.width = window.innerWidth;
	canvas.height = window.innerHeight;
})

file.onchange = () => {
	if (!file.files.length) return;
	audio.src = URL.createObjectURL(file.files[0]);
}

let audioCtx;
let analyzer;
let data;
let t = 0.0;

audio.onplay = () => {
	if (!audioCtx) {
		audioCtx = new AudioContext();

		const source = audioCtx.createMediaElementSource(audio);
		analyzer = audioCtx.createAnalyser();

		source.connect(analyzer);
		analyzer.connect(audioCtx.destination);

		analyzer.fftSize = 128;
		data = new Uint8Array(analyzer.frequencyBinCount);
		t = performance.now();
		draw();
	}
	audioCtx.resume();
}

function draw() {
	var dt = performance.now() - t;
	analyzer.getByteFrequencyData(data);

	ctx.clearRect(0, 0, canvas.width, canvas.height);

	const barWidth = canvas.width / data.length;

	for (let i = 0; i < data.length; i++) {
		const height = data[i] / 255 * canvas.height;

		ctx.fillStyle = `hsl(${i / data.length * 360 + 5}, 80%, ${(Math.sin(dt / 1000) / 2 + 0.5) * 100}%)`;
		let x = i * barWidth;
		let y = canvas.height - height;
		let w = barWidth - 1;
		let h = height;
		ctx.fillRect(x, y, w, h);
	}

	console.log(t);
	requestAnimationFrame(draw);
}