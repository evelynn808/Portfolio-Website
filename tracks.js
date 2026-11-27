// Your song list. Put the audio files in public/music/ (served from /music/).
// - title:    shown in the player and the track list
// - file:     path to the audio file (mp3, wav, ogg, m4a all work in browsers).
//             Keep each file under 25 MiB: Cloudflare Pages rejects anything larger.
// - download: optional filename the browser saves it as (defaults to the title)
export const tracks = [
    { title: 'A World Built on Evil', album: 'Necrosis', file: '/music/1a_world_built_on_evil.mp3' , bpm: 126},
    { title: 'Necrosis', album: 'Necrosis', file: '/music/2necrosis.mp3', bpm: 120 },
    { title: 'Black Box', album: 'Necrosis', file: '/music/3black_box.mp3', bpm: 110 },
    { title: 'The Baby', album: 'Necrosis', file: '/music/4the_baby.mp3', bpm: 125 },
    { title: 'I\'m Just a Curse, Aren\'t I?', album: 'Necrosis', file: '/music/5im_just_a_curse_arent_i.mp3', bpm: 150 },
    { title: 'Naive', album: 'Necrosis', file: '/music/6naive.mp3', bpm: 120},
    { title: 'Grocery Store Sushi', album: 'Necrosis', file: '/music/7grocery_store_sushi.mp3', bpm: 190},
    { title: 'Don\'t Hesitate, Pull the Trigger!', album: 'Necrosis', file: '/music/8burn_that_shit_down.mp3', bpm: 140 },
    { title: 'Track and Field', album: 'Necrosis', file: '/music/9track_and_field.mp3', bpm: 186 },
    { title: 'Texas', album: 'Necrosis', file: '/music/10texas_drift.mp3', bpm: 140 },
    { title: 'Recession Indicator', album: 'Necrosis', file: '/music/11recession_indicator.mp3', bpm: 120},
    { title: 'Snickle!(baba)', album: 'Necrosis', file: '/music/12snickle.mp3', bpm: 170 },
];