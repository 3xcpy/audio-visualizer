const file = document.getElementById("file");
const audio = document.getElementById("audio");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let audioCtx;
let analyzer;
let data;
let t = 0.0;
let particles = []
let maxSize = canvas.width / 128 * 5;

window.addEventListener('resize', function () {
	canvas.width = window.innerWidth;
	canvas.height = window.innerHeight;
	maxSize = canvas.width / 128 * 10;
})

file.onchange = () => {
	if (!file.files.length) return;
	audio.src = URL.createObjectURL(file.files[0]);
}

window.addEventListener('drop', (e) => {
	if ([...e.dataTransfer.items].some((item) => item.kind === "file")) {
		e.preventDefault();
		e.stopPropagation();
		file.files = e.dataTransfer.files;
		file.onchange.call();
	}
});


window.addEventListener("dragover", (e) => {
	const fileItems = [...e.dataTransfer.items].filter(
		(item) => item.kind === "file",
	);
	if (fileItems.length > 0) {
		e.preventDefault();
	}
});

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
	let dt = performance.now() - t;
	const wrapT = 5000;
	let r = dt % wrapT / wrapT * 360; // 0 - 360 every wrapT ms
	analyzer.getByteFrequencyData(data);

	ctx.clearRect(0, 0, canvas.width, canvas.height);


	let numBars = 0;
	for (let i = 0; i < data.length; i++) {
		if (data[i] > 0) numBars++;
	}
	const barWidth = canvas.width / numBars;
	let counter = 0;
	ctx.globalAlpha = 1;
	for (let i = 0; i < data.length; i++) {
		if(data[i] > 0) {
			const height = data[i];

			ctx.fillStyle = `hsl(${360 - (height / 255 * 180)}, 80%, 60%)`;
			let x = counter * barWidth;
			let w = barWidth - 1;
			let h = (height / 255) * canvas.height;
			let y = canvas.height - h;
			ctx.fillRect(x, y, w, h);
			particles.push([canvas.width / 2, canvas.height / 2, height, Math.cos(deg2rad((counter / numBars * 360 + r) % 360)), Math.sin(deg2rad((counter/numBars * 360 + r) % 360))]);
			counter++;
		}
	}

	let rl = []
	ctx.globalAlpha = 0.2;
	for (let i = 0; i < particles.length; i++) {
		let p = particles[i];
		p[0] += p[3] * 10;
		p[1] -= p[4] * 10;
		if (p[0] < 0 || p[0] > canvas.width || p[1] < 0 || p[1] > canvas.height) {rl.push(i);}
		ctx.fillStyle = `hsl(${p[2] / 255 * 180 - 90 % 360}, 80%, 50%)`;
		ctx.fillRect(p[0], p[1], p[2] / 255 * maxSize, p[2] / 255 * maxSize);
	}
	for (let i = 0; i < rl.length; i++) {
		particles.splice(rl[i], 1);
	}
	rl = []
	requestAnimationFrame(draw);
}

function deg2rad(deg) {
	return deg/360.0 * 2.0 * Math.PI;
}