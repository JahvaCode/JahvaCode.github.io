
var DIFFICULTY;
var SEED;
var LAYOUT;
var HIDDEN;
var STREAMER_MODE;
var VERSION;
var DIFFICULTYTEXT = [ "Very Easy", "Easy", "Medium", "Hard", "Very Hard"];

const DEFAULT_SQUARE_CLASS_NAME = "greysquare";
const ALL_COLOURS = [DEFAULT_SQUARE_CLASS_NAME, "bluesquare", "greensquare", "redsquare", "yellowsquare", "cyansquare", "brownsquare"];
var COLOUR_SELECTIONS = [
	[DEFAULT_SQUARE_CLASS_NAME, "greensquare"],
	[DEFAULT_SQUARE_CLASS_NAME, "bluesquare", "greensquare", "redsquare"],
	ALL_COLOURS
];
const COLOUR_NAMES = {"bluesquare": "Blue", "greensquare": "Green", "redsquare": "Red", "yellowsquare": "Yellow", "cyansquare": "Cyan", "brownsquare": "Brown"}
var COLOURCOUNT = 1; // used as an index in COLOUR_SELECTIONS and COLOURCOUNTTEXT
var COLOURCOUNTTEXT = [ "Green only", "Blue, Green, Red", "6 Colours"];
var COLOURSYMBOLS = false;
var DARK_MODE = false;
const NEVER_HIGHLIGHT_CLASS_NAME = "greensquare";
var LOCK_MODE = false;

var hoveredSquare;

// Keep a version ID and its generator/catalog together so shared links can be replayed.
var VERSIONS = [
	{ id: "26.3l", name: "Java 26.3", goals: currentGoals, generator: generateBoard, stable: true },
	{ id: "26.3k", name: "Java 26.3 (player audit)", goals: playerAudit26_3.goals, tags: playerAudit26_3.tags, generator: generateBoard, stable: true },
	{ id: "26.3j", name: "Java 26.3 (board balance)", goals: boardBalance26_3.goals, tags: boardBalance26_3.tags, generator: generateBoard, stable: true },
	{ id: "26.3i", name: "Java 26.3 (research catalog)", goals: research26_3.goals, tags: research26_3.tags, generator: generateBoard, stable: true },
	{ id: "26.3h", name: "Java 26.3 (death messages)", goals: deathMessages26_3.goals, tags: deathMessages26_3.tags, generator: generateBoard, stable: true },
	{ id: "26.3g", name: "Java 26.3 (catalog sweep)", goals: catalogSweep26_3.goals, tags: catalogSweep26_3.tags, generator: generateBoard, stable: true },
	{ id: "26.3f", name: "Java 26.3 (flagged goals)", goals: flagged26_3.goals, tags: flagged26_3.tags, generator: generateBoard, stable: true },
	{ id: "26.3e", name: "Java 26.3 (goal review)", goals: review26_3.goals, tags: review26_3.tags, generator: generateBoard, stable: true },
	{ id: "26.3d", name: "Java 26.3 (interactions catalog)", goals: interactions26_3.goals, tags: interactions26_3.tags, generator: generateBoard, stable: true },
	{ id: "26.3c", name: "Java 26.3 (difficulty review)", goals: difficultyReview26_3.goals, tags: difficultyReview26_3.tags, generator: generateBoard, stable: true },
	{ id: "26.3b", name: "Java 26.3 (mechanics catalog)", goals: mechanics26_3.goals, tags: mechanics26_3.tags, generator: generateBoard, stable: true },
	{ id: "26.3", name: "Java 26.3 (first catalog)", goals: first26_3.goals, tags: first26_3.tags, generator: generateBoard, stable: true },
	{ id:"1", name:"v1 [1.12.2]",		goals: bingoList_v1, generator: generator_v1, stable: true },
	{ id:"2", name:"v2 [1.12.2]",		goals: bingoList_v2, generator: generator_v2, stable: true },
	{ id:"3", name:"v3 [1.13.2]", 		goals: bingoList_v3, generator: generator_v2, stable: true },
	{ id:"4", name:"v4 [1.16.5]", 		goals: bingoList_v4, generator: generator_v3, stable: true },
	{ id: "dev", name: "dev [1.21]", goals: publicGoals1_21, generator: generator_v3, stable: false },
	{ id: "adam", name: "Java 1.21 (previous public catalog)", goals: publicGoals1_21, generator: generator_v3, stable: true },
	{ id: "adam19", name: "Adam [1.19.2]", goals: bingoList_v5, generator: generator_v3, stable: true },
];

// This is the newest stable version that users not specifying a version will get
var LATEST_VERSION = "26.3l";

const SQUARE_COUNT = 25;
const NODE_TYPE_TEXT = 3;
const TOOLTIP_TEXT_ATTR_NAME = "data-tooltiptext";
const TOOLTIP_IMAGE_ATTR_NAME = "data-tooltipimg";
const COLOUR_COUNT_SETTING_NAME = "bingoColourCount";
const COLOUR_SYMBOLS_SETTING_NAME = "bingoColourSymbols";
const COLOUR_THEME_SETTING_NAME = "bingoColourTheme";
const DARK_MODE_CLASS_NAME = "dark";

const SHOW_OPTIONS_MENU_CLASS_NAME = "show-options";

// Dropdowns and pause menu handling.
$(document).click(function(event) {
	const className = event.target.className;
	if (className.includes('dropdown-button')) {
		// if a button was clicked, toggle nearby dropdown
		$(event.target).siblings('.dropdown').toggle(100);
		return;
	}
	if (!$(event.target).closest(".dropdown-holder").length) {
		// Hide if click was anywhere BUT on a dropdown menu
		$('.dropdown').each(function() {
			$(this).hide(100);
		});
	}
	if (!$(event.target).closest(".pause-menu").length) {
		if (event.target.id != "options-toggle-button") {
			// Hide if click was anywhere BUT on a pause menu
			hideOptionsMenu();
		}
	}
	if (className.includes("pause-menu")) {
		// hide if clicking on pause-menu layout, but not on buttons/sliders
		hideOptionsMenu();
	}
});

$(document).ready(function()
{
	// Set the background to a random image
	document.body.className += "bg" + (Math.floor(Math.random() * 10) + 1);

	// By default hide the tooltips
	$(".tooltip").hide();

	$("#export").hide();

	// On clicking a goal square
	const bingoSquares = $("#bingo td");
	bingoSquares.click(function()
	{
		const square = $(this);
		if (canMarkSquare(square))
			setSquareColor(square, nextColour(square));
	});
	bingoSquares.contextmenu(function()
	{
		const square = $(this);
		if (canMarkSquare(square))
			setSquareColor(square, prevColour(square));
		return false;
	});

	const goalTooltip = $("#goalTooltip");
	// On hovering a goal square
	$("#bingo td img").hover(function()
	{
		goalTooltip.show();
	},function()
	{
		// After hovering, hide the tooltip again
		goalTooltip.hide();
	});

	// Move the tooltip with the mouse
	$(document).mousemove(function(e)
	{
		var x = e.pageX + 2;
		var y = e.pageY + 2;
		var width = goalTooltip.outerWidth() + 25;
		var height = goalTooltip.height() + 50;
		var maxX = $(window).width() + window.pageXOffset;
		var maxY = $(window).height() + window.pageYOffset;
		if (x + width > maxX) {
			x = maxX - width;
		}
		if (y + height > maxY) {
			y = y - height;
		}
		goalTooltip.css({left:x, top:y});
	});

	bingoSquares.hover(function(e)
	{
		hoveredSquare = $(this);
		// Fill the #goalTooltip with the content from the goal
		var tooltipImg = hoveredSquare.attr(TOOLTIP_IMAGE_ATTR_NAME);	
		var tooltipText = hoveredSquare.attr(TOOLTIP_TEXT_ATTR_NAME);
		$("#tooltipimg").attr('src', tooltipImg || null);
		$("#tooltipimg").toggle(tooltipImg != "");
		$("#tooltiptext").text(tooltipText);
	},function(e)
	{
		hoveredSquare = null;
	});
	const SHORTCUT_COLOURS = {
		48: DEFAULT_SQUARE_CLASS_NAME,
		96: DEFAULT_SQUARE_CLASS_NAME, // Numpad
		49: "bluesquare",
		97: "bluesquare",
		50: "greensquare",
		98: "greensquare",
		51: "redsquare",
		99: "redsquare",
		52: "yellowsquare",
		100: "yellowsquare",
		53: "cyansquare",
		101: "cyansquare",
		54: "brownsquare",
		102: "brownsquare",
		81 /* Q */: DEFAULT_SQUARE_CLASS_NAME
	};
	$(document).on("keydown", function(e)
	{
		if (hoveredSquare && e.which in SHORTCUT_COLOURS && canMarkSquare(hoveredSquare))
		{
			setSquareColor(hoveredSquare, SHORTCUT_COLOURS[e.which]);
		}
		if (e.keyCode == 27 /* Esc */)
		{
			toggleOptionsMenu();
		}
	});

	fillVersionSelection();
	$("#version_selection").change(function() {
		changeVersion($(this).val());
	});

	$(".pause-menu-close").click(function() {
		hideOptionsMenu();
	});
	$("#options-toggle-button").click(function() {
		toggleOptionsMenu();
	});

	window.onpopstate = function(event)
	{
		loadSettings();
	};

	loadSettings();
});

function toggleOptionsMenu()
{
	$("#bingo-box").toggleClass(SHOW_OPTIONS_MENU_CLASS_NAME);
}
function showOptionsMenu()
{
	$("#bingo-box").addClass(SHOW_OPTIONS_MENU_CLASS_NAME);
}
function hideOptionsMenu()
{
	$("#bingo-box").removeClass(SHOW_OPTIONS_MENU_CLASS_NAME);
}

function getColourClass(square)
{
	return ALL_COLOURS.find(c => square.hasClass(c));
}

function nextColour(square)
{
	return anotherColour(square, 1);
}

function prevColour(square)
{
	return anotherColour(square, -1);
}

function anotherColour(square, increment)
{
	const colourSelection = COLOUR_SELECTIONS[COLOURCOUNT];
	const currColour = getColourClass(square);
	const currIndex = colourSelection.indexOf(currColour);
	if (currIndex == -1)
	{
		// default to second colour
		return colourSelection[1];
	}
	const nextIndex = (colourSelection.length + currIndex + increment) % colourSelection.length;
	return colourSelection[nextIndex];
}

function loadSettings()
{
	getSettingsFromURL();
	getSettingsFromLocalStorage();
}

function getSettingsFromURL() {
	const [encodedSettings, seed, ...extraParts] = gup("s").split("_");
	const [difficulty, hidden, streamerMode, version] = encodedSettings.split("-");
	const validSeed = Boolean(seed) && extraParts.length === 0;
	SEED = validSeed ? seed : null;
	DIFFICULTY = /^[1-5]$/.test(difficulty) && validSeed ? Number(difficulty) : 3;
	HIDDEN = validSeed && hidden === "1";
	STREAMER_MODE = validSeed && streamerMode === "1";
	VERSION = getVersion(version || (validSeed ? "adam" : LATEST_VERSION)) || getVersion(LATEST_VERSION);
	LAYOUT = gup("layout") === "set" ? "set" : "random";
	if (!SEED) newSeed(false);

	updateLayout();
	updateHidden();
	updateStreamerMode();
	updateDifficulty();
	updateVersion();
	generateNewSheet();
}

function getLocalSetting(name) {
	try {
		return localStorage.getItem(name);
	} catch {
		return null;
	}
}

function getSettingsFromLocalStorage()
{
	const savedColourSymbols = getLocalSetting(COLOUR_SYMBOLS_SETTING_NAME);
	if (savedColourSymbols != null)
	{
		COLOURSYMBOLS = savedColourSymbols == "true" ? true : false;
	}
	updateColourSymbols();

	const savedColourCount = getLocalSetting(COLOUR_COUNT_SETTING_NAME);
	if (/^[0-2]$/.test(savedColourCount))
	{
		changeColourCount(savedColourCount);
	}
	else
	{
		// if not stored, then just use the default
		updateColourCount();
	}

	const savedColourTheme = getLocalSetting(COLOUR_THEME_SETTING_NAME);
	DARK_MODE = (savedColourTheme == DARK_MODE_CLASS_NAME);
	updateDarkMode();
}

/*
 * Call given function for every square. The given function shall take two arguments:
 * 1. an index
 * 2. the square's element
 */
function forEachSquare(f)
{
	for (var i = 0; i < SQUARE_COUNT; i++)
	{
		var slotId = "#slot"+ (i + 1);
		var square = $(slotId);
		f(i, square);
	}
}

function generateNewSheet()
{
	resetConnection();
	$("#connection").prop("disabled", false);
	$("#board-error").prop("hidden", true);
	$(".seed_for_copying").val(SEED);
	$(".seed_for_copying").attr("size", SEED.length);

	// Reset every goal square
	forEachSquare((i, square) => {
		square.contents().filter(function(){ return this.nodeType == NODE_TYPE_TEXT; }).remove();
		applySquareColour(square, DEFAULT_SQUARE_CLASS_NAME);
		square.attr(TOOLTIP_TEXT_ATTR_NAME, "").attr(TOOLTIP_IMAGE_ATTR_NAME, "");
	});

	let result;
	const random = Math.random;
	try {
		Math.seedrandom(SEED);
		result = VERSION.generator(LAYOUT, DIFFICULTY, VERSION.goals, VERSION.tags);
		if (Array.from(result).filter(Boolean).length !== SQUARE_COUNT) throw new Error("Incomplete bingo card");
	} catch (error) {
		console.error(error);
		$("#board-error").text("Could not generate this card. Try a new seed or another difficulty.").prop("hidden", false);
		$("#connection").prop("disabled", true);
		return;
	} finally {
		Math.random = random;
	}

	forEachSquare((i, square) => {
		var goal = result[i];

		square.append(document.createTextNode(goal.generatedName));

		square.attr(TOOLTIP_TEXT_ATTR_NAME, goal.tooltiptext || "");
		square.attr(TOOLTIP_IMAGE_ATTR_NAME, goal.tooltipimg || "");

		if (goal.tags && goal.tags.findIndex(t => t.name == "Never") != -1)
		{
			setSquareColor(square, NEVER_HIGHLIGHT_CLASS_NAME);
		}
	});
}

// Create a new seed
function newSeed(remakeSheet)
{
	// Making a new 5 digit seed
	SEED = Math.floor((Math.random() * 90000) + 10000).toString();

	// Update the seed in the URL
	pushNewUrl();

	// If a new sheet is required, generate one
	if (remakeSheet)
	{
		generateNewSheet();
	}
}

function updateLayout() {
	$("#whatlayout").text(LAYOUT === "set" ? "Use Random Layout" : "Use Fixed Layout");
}

function changeLayout() {
	LAYOUT = LAYOUT === "set" ? "random" : "set";
	updateLayout();
	pushNewUrl();
	generateNewSheet();
}

function updateHidden()
{
	const box = $("#bingo-box");
	const hiddenCssClassName = "hidden";
	const button = document.getElementById("ishidden");
	if (HIDDEN)
	{
		// Hide the goals and change the hidden setting's text
		box.addClass(hiddenCssClassName);
		button.innerHTML = "Show Table";
	}
	else
	{
		HIDDEN = false;
		// Show the goals and change the hidden setting's text
		box.removeClass(hiddenCssClassName);
		button.innerHTML = "Hide Table";
	}
}

function toggleHidden()
{
	// Invert HIDDEN setting, then update
	HIDDEN = !HIDDEN;
	updateHidden();
	pushNewUrl(true);
}

function popoutBingoCard(){
	window.open(window.location.href, "_blank", "toolbar=no, status=no, menubar=no, scrollbars=no, width=745, height=715");
}

function toggleStreamerMode()
{
	STREAMER_MODE = !STREAMER_MODE;
	$(".dropdown").hide();
	hideOptionsMenu();
	updateStreamerMode();
	pushNewUrl(true);
}

function updateStreamerMode()
{
	const cssClassName = "streamer-mode";
	const body = $("body");
	if (STREAMER_MODE)
	{
		body.addClass(cssClassName);
	}
	else
	{
		body.removeClass(cssClassName);
	}
}

// TODO reduce code duplication between sliders
function updateDifficulty()
{
	$(".difficulty-text").text(DIFFICULTYTEXT[DIFFICULTY - 1]);
	$("#difficultyRange").val(DIFFICULTY);
}

function changeDifficulty(value)
{
	DIFFICULTY = parseInt(value);
	updateDifficulty();
	generateNewSheet();
	pushNewUrl();
}

function updateColourCount()
{
	$(".colourCount-text").text(COLOURCOUNTTEXT[COLOURCOUNT]);
	$("#colourCountRange").val(COLOURCOUNT);
	if (COLOURCOUNT === 0)
		$("#colourSelect").show();
	else
		$("#colourSelect").hide();

}

function cycleColour() {
	var i = (ALL_COLOURS.indexOf(COLOUR_SELECTIONS[COLOURCOUNT][1]) + 1) % ALL_COLOURS.length;
	i = i || 1; // set to 1 if 0
	COLOUR_SELECTIONS[COLOURCOUNT][1] = ALL_COLOURS[i];
	COLOURCOUNTTEXT[0] = COLOUR_NAMES[ALL_COLOURS[i]] + " only";
	$(".colourCount-text").text(COLOURCOUNTTEXT[COLOURCOUNT]);
}

function changeColourCount(value)
{
	const maybeColourCount = parseInt(value);
	if (isNaN(maybeColourCount))
	{
		COLOURCOUNT = 1;
	}
	else
	{
		COLOURCOUNT = Math.max(0, Math.min(COLOUR_SELECTIONS.length - 1, maybeColourCount));
	}
	updateColourCount();
	pushNewLocalSetting(COLOUR_COUNT_SETTING_NAME, COLOURCOUNT);
}

function updateColourSymbols()
{
	$(".symbol").css("display", !COLOURSYMBOLS ? "none" : "inline");
	const button = document.getElementById("colourSymbols");
	button.innerHTML = COLOURSYMBOLS ? "Hide Symbols" : "Show Symbols";
}

function toggleColourSymbols()
{
	COLOURSYMBOLS = !COLOURSYMBOLS;
	updateColourSymbols();
	pushNewLocalSetting(COLOUR_SYMBOLS_SETTING_NAME, COLOURSYMBOLS);
}

function updateDarkMode()
{
	const smoothTransitionClassName = "smooth-transition";
	const body = $("body");
	body.addClass(smoothTransitionClassName);
	if (DARK_MODE)
	{
		body.addClass(DARK_MODE_CLASS_NAME);
	}
	else
	{
		body.removeClass(DARK_MODE_CLASS_NAME);
	}
	$(".dark-mode-button").text(DARK_MODE ? "Light Mode" : "Dark Mode");
	setTimeout(() => {
		body.removeClass(smoothTransitionClassName);
	}, 1000);
}

function toggleDarkMode()
{
	DARK_MODE = !DARK_MODE;
	updateDarkMode();
	pushNewLocalSetting(COLOUR_THEME_SETTING_NAME, DARK_MODE ? DARK_MODE_CLASS_NAME : "light");
}

function toggleLockMode() {
	if (LOCK_MODE = !LOCK_MODE) // Toggles. If it is now in lock mode
	{
		changeColourCount(0);
		$("#lockMode").html("Disable Lock Mode");
		$("#colourCountRange").prop('disabled', true);
	}
	else
	{
		$("#lockMode").html("Enable Lock Mode");
		$("#colourCountRange").prop('disabled', false);
	}
}

function pushNewUrl(keepInvite = false)
{
	var hidden = HIDDEN ? "1" : "0";
	var streamerMode = STREAMER_MODE ? "1" : "0";
	const query = new URLSearchParams({ s: DIFFICULTY + "-" + hidden + "-" + streamerMode + "-" + VERSION.id + "_" + SEED });
	if (LAYOUT === "set") query.set("layout", "set");
	const invite = keepInvite && gup("room");
	if (invite) query.set("room", invite);
	window.history.pushState(null, "", "?" + query);
}

function pushNewLocalSetting(name, value)
{
	try
	{
		localStorage.setItem(name, value.toString());
	}
	catch (ignored)
	{
	}
}

function getVersion(versionId)
{
	for (var i=0; i<VERSIONS.length; i++)
	{
		if (versionId == VERSIONS[i].id)
		{
			return VERSIONS[i];
		}
	}
	return undefined;
}

function updateVersion()
{
	$("#version_selection").val(VERSION.id);
	$("#versions-toggle-button").html(VERSION.name);
	$(".versionText").html(VERSION.name);
	if (VERSION.id != LATEST_VERSION && VERSION.stable)
	{
		$("#version_notice").css("display", "block");
	} else {
		$("#version_notice").css("display", "none");
	}
	if (!VERSION.stable) {
		$("#version_notice_unstable").css("display", "block");
	} else {
		$("#version_notice_unstable").css("display", "none");
	}
}

function changeVersion(versionId)
{
	VERSION = getVersion(versionId);
	generateNewSheet();
	updateVersion();
	pushNewUrl();
}

function fillVersionSelection()
{
	VERSIONS.forEach(function(value) {
		var label = value.name;
		if (value.stable)
		{
			label += " (stable)";
		}
		else
		{
			label += " (WIP)";
		}
		$("#version_selection").append($('<option></option>').val(value.id).html(label))
		var button = $('<button class="button version-button"></button>');
		$("#versions-dropdown-main").append(button);
		button.html(label);
		button.click(function() {
			changeVersion(value.id);
		});
	});
}

function canMarkSquare(square) {
	return square.text().trim() !== "" &&
		(!LOCK_MODE || COLOUR_SELECTIONS[COLOURCOUNT].includes(getColourClass(square)));
}

function applySquareColour(square, colour) {
	square.removeClass(ALL_COLOURS).addClass(colour);
}

function setSquareColor(square, colorClass)
{
	applySquareColour(square, colorClass);
	updateConnectionSquare(square, colorClass);
}

function copySeedToClipboard(id, event)
{
	var id = "#"+id;
	if (navigator.clipboard)
	{
		navigator.clipboard.writeText($(id).val()).then(ignored => {
			showCopiedTooltip(event);
		}, err => {
			console.error('Async: Could not copy text: ', err);
			alert("Could not copy. Select the text and copy it manually.");
		});
	}
	else
	{
		$(id).select();

		try
		{
			var successful = document.execCommand('copy');
			if (!successful)
			{
				alert("Could not copy. Select the text and copy it manually.");
			}
			else
			{
				showCopiedTooltip(event);
			}
		}
		catch (err)
		{
			alert("Could not copy. Select the text and copy it manually.");
		}

		// Deselect
		$(id).blur();
	}
}

function showCopiedTooltip(event)
{
	const offset = $(event.target).offset();
	const x = offset.left + event.target.offsetWidth;
	const y = offset.top;
	$("#copiedTooltip").css({left:x, top: y})
		.css("display", "block")
		.delay(100)
		.fadeOut(1000, () => {
			$(this).hide().fadeIn(0);
		});
}

function createGoalExport()
{
	let result = [];
	forEachSquare((i, square) => {
		result.push({
			name: square.text(),
			tooltip: square.attr(TOOLTIP_TEXT_ATTR_NAME)
		});
	});
	$("#export textarea").val(JSON.stringify(result));
	$("#export").show();
}

function hideGoalExport()
{
	$("#export").hide();
}

// Made this a function for readability and ease of use
function getRandomInt(min, max)
{
	return Math.floor(Math.random() * (max - min + 1)) + min;
}

// https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams
function gup( name )
{
	let params = new URLSearchParams(document.location.search);
	let result = params.get(name);
	if (result == null)
	{
		return "";
	}
	else
	{
		return result;
	}
}

// random source: www.engin33r.net/bingo/random.js
(function(j,i,g,m,k,n,o){function q(b){var e,f,a=this,c=b.length,d=0,h=a.i=a.j=a.m=0;a.S=[];a.c=[];for(c||(b=[c++]);d<g;)a.S[d]=d++;for(d=0;d<g;d++)e=a.S[d],h=h+e+b[d%c]&g-1,f=a.S[h],a.S[d]=f,a.S[h]=e;a.g=function(b){var c=a.S,d=a.i+1&g-1,e=c[d],f=a.j+e&g-1,h=c[f];c[d]=h;c[f]=e;for(var i=c[e+h&g-1];--b;)d=d+1&g-1,e=c[d],f=f+e&g-1,h=c[f],c[d]=h,c[f]=e,i=i*g+c[e+h&g-1];a.i=d;a.j=f;return i};a.g(g)}function p(b,e,f,a,c){f=[];c=typeof b;if(e&&c=="object")for(a in b)if(a.indexOf("S")<5)try{f.push(p(b[a],e-1))}catch(d){}return f.length?f:b+(c!="string"?"\0":"")}function l(b,e,f,a){b+="";for(a=f=0;a<b.length;a++){var c=e,d=a&g-1,h=(f^=e[a&g-1]*19)+b.charCodeAt(a);c[d]=h&g-1}b="";for(a in e)b+=String.fromCharCode(e[a]);return b}i.seedrandom=function(b,e){var f=[],a;b=l(p(e?[b,j]:arguments.length?b:[(new Date).getTime(),j,window],3),f);a=new q(f);l(a.S,j);i.random=function(){for(var c=a.g(m),d=o,b=0;c<k;)c=(c+b)*g,d*=g,b=a.g(1);for(;c>=n;)c/=2,d/=2,b>>>=1;return(c+b)/d};return b};o=i.pow(g,m);k=i.pow(2,k);n=k*2;l(i.random(),j)})([],Math,256,6,52);
