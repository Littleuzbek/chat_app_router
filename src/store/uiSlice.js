import { createSlice } from "@reduxjs/toolkit";

const uiSlice = createSlice({
    name: 'ui',
    initialState:{
        loader: true,
        uploadProgress: null,
        unloaded: false,
        progress: null,
        viewContent: false,
        menu: false,
        forwardList: false,
        forwardingUserId: '',
        listCtx: false,
        messageCtx: false,
        doubleDeleteMessage: false,
        doubleDeleteChat: false,
        condition: false,
        about: false,
        addMembers: false,
        newGroup: false,
        newChannel: false,
        headerMenu: false

    },
    reducers:{
        setLoader(state,action){
            state.loader = action.payload;
        },
        setUploadProgress(state, action){
            state.uploadProgress = action.payload;
        },
        setUnloaded(state,action){
            state.unloaded = action.payload;
        },
        setProgress(state,action){
            state.progress = action.payload;
        },
        setViewContent(state,action){
            state.viewContent = action.payload
        },
        setMenu(state,action){
            state.menu = action.payload
        },
        setForwardList(state,action){
            state.forwardList = action.payload
        },
        setForwardingUserId(state,action){
            state.forwardingUserId = action.payload
        },
        toggleContextValue(state,action){
            const actions = action.payload

            if(actions.type === 'list'){
                state.listCtx = actions.value,
                state.messageCtx = false
            }
            if(actions.type === 'message'){
                state.messageCtx = actions.value,
                state.listCtx = false
            }
        },
        setDoubleDeleteMessage(state,action){
            state.doubleDeleteMessage = action.payload
        },
        setDoubleDeleteChat(state,action){
            state.doubleDeleteChat = action.payload
        },
        setCondition(state,action){
            state.condition = action.payload;
        },
        setAbout(state,action){
            state.about = action.payload
        },
        setAddMembers(state,action){
            state.addMembers = action.payload
        },
        setHeaderMenu(state,action){
            state.headerMenu = action.payload
        }
       
    }
})

export const uiActions = uiSlice.actions;

export default uiSlice 