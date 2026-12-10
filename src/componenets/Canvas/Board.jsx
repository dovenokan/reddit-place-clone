/* eslint-disable no-unused-vars */
/* eslint-disable array-callback-return */
import { useEffect,useState } from 'react';
import { ref, onValue, update, serverTimestamp } from 'firebase/database';
import { WriteData } from '../../utils/fb_funcs';
import realtime from '../../config/fb_config';
import { colors } from '../../utils/palette';
import Square from './Square';
import Tools from '../Tools/Tools';
import { TransformWrapper, TransformComponent } from "@tiendeo/react-zoom-pan-pinch";

function Board({userData}) {
    const range = [...Array(6400).keys()];
    const [currentColor, setCurrentColor] = useState(colors.c1);
    const [colorMap, setColorMap] = useState([])
    const [loading, setLoading] = useState(true);

    function initCanvas(){
        if (userData.uid==="Mtmma7pFXpWJsFEeIAUbN22aZkB3") {
            range.map((n) => {
                WriteData(realtime,`6400_board/${n}`,{
                    id: n,
                    color: "white",
                    lastModifier: "",
                })
            })
        }else{
            alert("You are not authorized to reset")
        }
    }

    function updateSquare(id, color){
        // one atomic update: the square and the user's cooldown record
        update(ref(realtime), {
            [`6400_board/${id}`]: {
                id,
                color,
                lastModifierEmail: userData.email,
                lastModifierUID: userData.uid,
                ts: serverTimestamp(),
            },
            [`users/${userData.uid}`]: {
                lastId: id,
                lastPlace: serverTimestamp(),
            },
        }).catch(() => {}) // rejected by rules (cooldown etc.)
    }

    function SquareColorize(color) {
        let r = document.querySelector(':root');
        r.style.setProperty('--squareBgColor', color);
        setCurrentColor(color)
    }

    useEffect(() => {
        // onValue returns an unsubscribe function
        return onValue(ref(realtime, "6400_board"), (snapshot) => {
            setColorMap(Object.values(snapshot.val() ?? {}))
            setLoading(false)
        })
    }, [])

    
    if (loading) {
        return(
            <div className="Loading">
                <div className="Loading_Text">Loading...</div>
            </div>
        )
    }
    
    return(
        <TransformWrapper
            limitToBounds={false}
            minScale={0}
            maxScale={15}
            initialScale={0}
            initialPositionX={100}
            initialPositionY={100}
        >
            <Tools setCurrentColor={SquareColorize} initCanvas={initCanvas} userData={userData} />
            <TransformComponent>
                <div className="Board">
                    <div className="Canvas">
                        { colorMap.map((val,key)=>{
                            return (
                                <Square upadateSquare={()=>updateSquare(val.id,currentColor)} key={key} id={val.id} color={val.color} />
                            )
                        })}
                    </div>
                </div>
            </TransformComponent>
        </TransformWrapper>
    )
}

export default Board;